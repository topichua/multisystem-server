import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import sgMail from "@sendgrid/mail";
import {
  SENDGRID_PRICE_TEMPLATE_ID,
  SENDGRID_REGISTRATION_TEMPLATE_ID,
  SENDGRID_PASSWORD_RESET_TEMPLATE_ID,
} from "./sendgrid.constants";

type SendDynamicTemplateParams = {
  to: string;
  templateId: string;
  dynamicTemplateData: Record<string, string>;
};

@Injectable()
export class SendgridService {
  private readonly log = new Logger(SendgridService.name);

  constructor(private readonly config: ConfigService) {}

  async sendPriceEmail(to: string, price: string): Promise<void> {
    const templateId =
      this.config.get<string>("SENDGRID_PRICE_TEMPLATE_ID")?.trim() ||
      SENDGRID_PRICE_TEMPLATE_ID;
    await this.sendDynamicTemplate({
      to,
      templateId,
      dynamicTemplateData: {
        price: price.trim(),
      },
    });
  }

  async sendWorkspaceInvitationEmail(
    to: string,
    name: string,
    invitationLink: string,
  ): Promise<void> {
    const templateId =
      this.config.get<string>("SENDGRID_PRICE_TEMPLATE_ID")?.trim() ||
      SENDGRID_PRICE_TEMPLATE_ID;
    await this.sendDynamicTemplate({
      to,
      templateId,
      dynamicTemplateData: {
        name: name.trim(),
        invitationLink: invitationLink.trim(),
      },
    });
  }

  async sendRegistrationConfirmationEmail(params: {
    to: string;
    firstName: string;
    companyName: string;
    confirmUrl: string;
    expiresIn: string;
    logoUrl: string;
    supportEmail: string;
  }): Promise<void> {
    const templateId =
      this.config.get<string>("SENDGRID_REGISTRATION_TEMPLATE_ID")?.trim() ||
      SENDGRID_REGISTRATION_TEMPLATE_ID;
    await this.sendDynamicTemplate({
      to: params.to,
      templateId,
      dynamicTemplateData: {
        first_name: params.firstName.trim(),
        company_name: params.companyName.trim(),
        email: params.to.trim(),
        confirm_url: params.confirmUrl.trim(),
        expires_in: params.expiresIn.trim(),
        logo_url: params.logoUrl.trim(),
        support_email: params.supportEmail.trim(),
      },
    });
  }

  async sendPasswordResetEmail(params: {
    to: string;
    firstName: string;
    resetUrl: string;
    expiresIn: string;
    logoUrl: string;
    supportEmail: string;
  }): Promise<void> {
    const templateId =
      this.config.get<string>("SENDGRID_PASSWORD_RESET_TEMPLATE_ID")?.trim() ||
      SENDGRID_PASSWORD_RESET_TEMPLATE_ID;
    await this.sendDynamicTemplate({
      to: params.to,
      templateId,
      dynamicTemplateData: {
        first_name: params.firstName.trim(),
        email: params.to.trim(),
        reset_url: params.resetUrl.trim(),
        expires_in: params.expiresIn.trim(),
        logo_url: params.logoUrl.trim(),
        support_email: params.supportEmail.trim(),
      },
    });
  }

  private async sendDynamicTemplate(
    params: SendDynamicTemplateParams,
  ): Promise<void> {
    const apiKey = this.config.get<string>("SENDGRID_API_KEY")?.trim();
    const from = this.config.get<string>("SENDGRID_FROM_EMAIL")?.trim();
    if (!apiKey) {
      throw new InternalServerErrorException(
        "SENDGRID_API_KEY is not configured",
      );
    }
    if (!from) {
      throw new InternalServerErrorException(
        "SENDGRID_FROM_EMAIL is not configured",
      );
    }

    sgMail.setApiKey(apiKey);

    try {
      await sgMail.send({
        to: params.to.trim(),
        from,
        templateId: params.templateId,
        dynamicTemplateData: params.dynamicTemplateData,
      });
    } catch (e) {
      const err = e instanceof Error ? e.message : String(e);
      const detail = this.formatSendGridErrorDetail(e);
      this.log.warn(
        `SendGrid email failed to=${params.to}: ${err}${detail}`,
      );
      throw new BadGatewayException("Failed to send email");
    }
  }

  private formatSendGridErrorDetail(error: unknown): string {
    if (error === null || typeof error !== "object") {
      return "";
    }
    const response = (error as { response?: { body?: unknown } }).response;
    if (response?.body == null) {
      return "";
    }
    try {
      return ` body=${JSON.stringify(response.body)}`;
    } catch {
      return "";
    }
  }
}
