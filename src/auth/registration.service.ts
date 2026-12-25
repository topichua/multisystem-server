import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  forwardRef,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, LessThan, Repository } from "typeorm";
import {
  RegistrationToken,
  User,
  UserStatus,
  Workspace,
  WorkspaceMember,
  WorkspaceMemberStatus,
  WorkspaceRole,
} from "../database/entities";
import { DEFAULT_SUPPORT_EMAIL } from "../sendgrid/sendgrid.constants";
import { SendgridService } from "../sendgrid/sendgrid.service";
import { ConversationGroupDefaultsService } from "../conversations/conversation-group-defaults.service";
import { OrderStatusDefaultsService } from "../orders/order-status-defaults.service";
import { OrderStatusAutomationDefaultsService } from "../order-status-automations/order-status-automation-defaults.service";
import { BillingProvisioningService } from "../billing/billing-provisioning.service";
import { PERMISSION_KEYS } from "../workspace-access/permissions/permission-keys";
import { PasswordService } from "../users/crypto/password.service";
import { REGISTRATION_ERROR_CODES } from "./registration-error-codes";
import type { ConfirmRegistrationResponseDto } from "./dto/confirm-registration-response.dto";
import type { StartRegistrationRequestDto } from "./dto/start-registration-request.dto";
import type { StartRegistrationResponseDto } from "./dto/start-registration-response.dto";
import { RegistrationTokenCryptoService } from "./registration-token-crypto.service";
import { InvitationTokenService } from "../users/crypto/invitation-token.service";

const REGISTRATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const REGISTRATION_EXPIRES_LABEL = "24 години";

@Injectable()
export class RegistrationService {
  private readonly log = new Logger(RegistrationService.name);

  constructor(
    @InjectRepository(RegistrationToken)
    private readonly registrationTokenRepo: Repository<RegistrationToken>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly passwordService: PasswordService,
    private readonly registrationTokenCrypto: RegistrationTokenCryptoService,
    private readonly invitationTokenService: InvitationTokenService,
    private readonly sendgrid: SendgridService,
    private readonly config: ConfigService,
    private readonly conversationGroupDefaults: ConversationGroupDefaultsService,
    private readonly orderStatusDefaults: OrderStatusDefaultsService,
    @Inject(forwardRef(() => OrderStatusAutomationDefaultsService))
    private readonly automationDefaults: OrderStatusAutomationDefaultsService,
    private readonly billingProvisioning: BillingProvisioningService,
  ) {}

  async startRegistration(
    dto: StartRegistrationRequestDto,
  ): Promise<StartRegistrationResponseDto> {
    const email = dto.email.trim().toLowerCase();
    const phone = this.normalizePhone(dto.phone);
    await this.assertEmailAvailable(email);

    const rawToken = this.registrationTokenCrypto.generateRawToken();
    const confirmUrl = this.buildConfirmUrl(rawToken);
    const tokenHash = this.registrationTokenCrypto.hash(rawToken);
    const passwordHash = await this.passwordService.hash(dto.password);
    const expiresAt = new Date(Date.now() + REGISTRATION_TOKEN_TTL_MS);

    const pending = await this.registrationTokenRepo.save(
      this.registrationTokenRepo.create({
        tokenHash,
        email,
        companyName: dto.companyName.trim(),
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        phone,
        passwordHash,
        expiresAt,
        usedAt: null,
      }),
    );

    try {
      await this.sendConfirmationEmail(pending, confirmUrl);
    } catch (e) {
      const err = e instanceof Error ? e.message : String(e);
      this.log.warn(
        `Registration confirmation email failed to=${email}: ${err}`,
      );
      await this.registrationTokenRepo.delete({ id: pending.id });
      throw new BadGatewayException({
        statusCode: 502,
        error: "Bad Gateway",
        message: "Failed to send the confirmation email. Try again later.",
        code: REGISTRATION_ERROR_CODES.EMAIL_NOT_SENT,
      });
    }

    // Older links stop working only once the new one has been sent.
    await this.registrationTokenRepo.delete({
      email,
      usedAt: IsNull(),
      createdAt: LessThan(pending.createdAt),
    });

    if (!this.isProduction()) {
      return { success: true, confirmUrl };
    }
    return { success: true };
  }

  async confirmRegistration(
    token: string,
  ): Promise<ConfirmRegistrationResponseDto> {
    const rawToken = token.trim();
    if (!rawToken) {
      throw new BadRequestException("Registration token is required");
    }

    const tokenHash = this.registrationTokenCrypto.hash(rawToken);
    const pending = await this.registrationTokenRepo.findOne({
      where: { tokenHash },
    });
    if (!pending) {
      throw this.tokenError(
        REGISTRATION_ERROR_CODES.TOKEN_INVALID,
        "Invalid or expired registration token. Use the raw token from the email link (?token=…), not token_hash from the database.",
      );
    }
    if (pending.usedAt != null) {
      throw this.tokenUsedError();
    }
    if (pending.expiresAt.getTime() <= Date.now()) {
      throw this.tokenExpiredError();
    }

    await this.assertEmailAvailable(pending.email);

    const now = new Date();
    const result = await this.userRepo.manager.transaction(async (em) => {
      const tokenRepo = em.getRepository(RegistrationToken);
      const locked = await tokenRepo.findOne({
        where: { id: pending.id, usedAt: IsNull() },
        lock: { mode: "pessimistic_write" },
      });
      if (!locked) {
        throw this.tokenUsedError();
      }
      if (locked.expiresAt.getTime() <= Date.now()) {
        throw this.tokenExpiredError();
      }

      const userRepo = em.getRepository(User);
      const emailTaken = await userRepo.exist({
        where: { email: locked.email },
      });
      if (emailTaken) {
        throw new ConflictException("Email already in use");
      }

      const user = await userRepo.save(
        userRepo.create({
          email: locked.email,
          firstName: locked.firstName,
          lastName: locked.lastName,
          phone: locked.phone,
          mobilePhoneHash: this.mobilePhoneHashFromPhone(locked.phone),
          passwordHash: locked.passwordHash,
          status: UserStatus.Active,
          emailVerifiedAt: now,
          metadata: {},
        }),
      );

      const workspace = await em.getRepository(Workspace).save(
        em.getRepository(Workspace).create({
          name: locked.companyName,
          ownerId: user.id,
        }),
      );

      const ownerRole = await em.getRepository(WorkspaceRole).save(
        em.getRepository(WorkspaceRole).create({
          workspaceId: workspace.id,
          slug: "owner",
          name: "Owner",
          description: null,
          color: null,
          permissions: [...PERMISSION_KEYS],
          permissionOptions: {},
          permissionOptionLists: {},
        }),
      );

      const member = await em.getRepository(WorkspaceMember).save(
        em.getRepository(WorkspaceMember).create({
          workspaceId: workspace.id,
          userId: user.id,
          roleId: ownerRole.id,
          status: WorkspaceMemberStatus.ACTIVE,
          invitedByUserId: null,
          joinedAt: now,
          color: null,
          integrationScopes: null,
        }),
      );

      // Part of the same transaction: if any step fails, nothing is created
      // and the link stays valid for another attempt.
      await this.conversationGroupDefaults.ensureSystemGroups(workspace.id, em);
      await this.orderStatusDefaults.ensureSystemStatuses(workspace.id, em);
      await this.automationDefaults.createRecommendedDeliveryAutomations(
        workspace.id,
        em,
      );
      await this.automationDefaults.createRecommendedPaymentAutomations(
        workspace.id,
        em,
      );
      await this.billingProvisioning.ensureForWorkspace(workspace.id, em);

      locked.usedAt = now;
      await tokenRepo.save(locked);

      return { user, workspace, member, ownerRole };
    });

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        phone: result.user.phone,
        emailVerifiedAt: result.user.emailVerifiedAt,
      },
      workspace: {
        id: result.workspace.id,
        name: result.workspace.name,
        ownerId: result.workspace.ownerId,
      },
      member: {
        id: result.member.id,
        workspaceId: result.member.workspaceId,
        userId: result.member.userId,
        roleSlug: result.ownerRole.slug,
        status: result.member.status,
      },
    };
  }

  private async sendConfirmationEmail(
    pending: RegistrationToken,
    confirmUrl: string,
  ): Promise<void> {
    if (!this.isProduction() && this.isSendgridDisabled()) {
      return;
    }
    await this.sendgrid.sendRegistrationConfirmationEmail({
      to: pending.email,
      firstName: pending.firstName,
      companyName: pending.companyName,
      confirmUrl,
      expiresIn: REGISTRATION_EXPIRES_LABEL,
      logoUrl: this.resolveLogoUrl(),
      supportEmail: this.resolveSupportEmail(),
    });
  }

  private isProduction(): boolean {
    return this.config.get<string>("NODE_ENV") === "production";
  }

  private isSendgridDisabled(): boolean {
    const enabled = this.config.get<string>("SENDGRID_ENABLED")?.trim();
    return enabled === "false" || enabled === "0";
  }

  private tokenUsedError(): BadRequestException {
    return this.tokenError(
      REGISTRATION_ERROR_CODES.TOKEN_USED,
      "Registration token has already been used",
    );
  }

  private tokenExpiredError(): BadRequestException {
    return this.tokenError(
      REGISTRATION_ERROR_CODES.TOKEN_EXPIRED,
      "Registration token has expired",
    );
  }

  private tokenError(code: string, message: string): BadRequestException {
    return new BadRequestException({
      statusCode: 400,
      error: "Bad Request",
      message,
      code,
    });
  }

  private async assertEmailAvailable(email: string): Promise<void> {
    const taken = await this.userRepo.exist({ where: { email } });
    if (taken) {
      throw new ConflictException("Email already in use");
    }
  }

  private normalizePhone(raw: string | null | undefined): string | null {
    if (raw == null) {
      return null;
    }
    const trimmed = raw.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private mobilePhoneHashFromPhone(
    phone: string | null | undefined,
  ): string | null {
    const normalized = this.normalizePhone(phone);
    if (!normalized) {
      return null;
    }
    const digits = normalized.replace(/\D/g, "");
    return digits.length === 0
      ? null
      : this.invitationTokenService.hash(digits);
  }

  private buildConfirmUrl(rawToken: string): string {
    return `${this.resolveAppUrl()}/register/confirm?token=${encodeURIComponent(rawToken)}`;
  }

  private resolveLogoUrl(): string {
    return (
      this.config.get<string>("EMAIL_LOGO_URL")?.trim() ||
      `${this.resolveAppUrl()}/logos/logo.png`
    );
  }

  private resolveSupportEmail(): string {
    return (
      this.config.get<string>("SUPPORT_EMAIL")?.trim() || DEFAULT_SUPPORT_EMAIL
    );
  }

  private resolveAppUrl(): string {
    const base = this.config.get<string>("APP_URL")?.trim().replace(/\/$/, "");
    if (!base) {
      throw new InternalServerErrorException("APP_URL is not configured");
    }
    return base;
  }
}
