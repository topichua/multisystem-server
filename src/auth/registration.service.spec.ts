import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  HttpException,
} from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import type { EntityManager } from "typeorm";
import {
  RegistrationToken,
  User,
  Workspace,
  WorkspaceMember,
  WorkspaceRole,
} from "../database/entities";
import { InvitationTokenService } from "../users/crypto/invitation-token.service";
import type { PasswordService } from "../users/crypto/password.service";
import { REGISTRATION_ERROR_CODES } from "./registration-error-codes";
import { RegistrationTokenCryptoService } from "./registration-token-crypto.service";
import { RegistrationService } from "./registration.service";

type Row = Record<string, unknown>;
type Store = Map<unknown, Row[]>;

const dto = {
  companyName: "Test Shop",
  firstName: "Олена",
  lastName: "Тестова",
  email: "Owner@Example.com",
  phone: "+380501234567",
  password: "test-password",
};

/** In-memory tables. A failed transaction leaves the committed rows untouched. */
function buildDatabase() {
  let committed: Store = new Map();
  let nextId = 1;

  // `IsNull()` and `LessThan(date)` are the only operators the service uses.
  const matches = (row: Row, where: Row) =>
    Object.entries(where).every(([key, expected]) => {
      const operator = expected as { type?: string; value?: unknown } | null;
      if (operator?.type === "isNull") return row[key] == null;
      if (operator?.type === "lessThan") {
        return (row[key] as Date) < (operator.value as Date);
      }
      return row[key] === expected;
    });

  const repository = (store: () => Store, entity: unknown) => {
    const rows = () => store().get(entity) ?? [];
    return {
      create: (value: Row) => ({ ...value }),
      save: (value: Row) => {
        const id = (value.id as number | undefined) ?? nextId++;
        // Later rows get later dates, even within one millisecond.
        const createdAt = value.createdAt ?? new Date(id * 1000);
        const saved = { ...value, id, createdAt };
        store().set(entity, [
          ...rows().filter((r) => r.id !== saved.id),
          saved,
        ]);
        return Promise.resolve({ ...saved });
      },
      findOne: ({ where }: { where: Row }) => {
        const row = rows().find((r) => matches(r, where));
        return Promise.resolve(row ? { ...row } : null);
      },
      exist: ({ where }: { where: Row }) =>
        Promise.resolve(rows().some((r) => matches(r, where))),
      delete: (where: Row) => {
        store().set(
          entity,
          rows().filter((r) => !matches(r, where)),
        );
        return Promise.resolve();
      },
    };
  };

  const manager = {
    transaction: async <T>(run: (em: EntityManager) => Promise<T>) => {
      const draft: Store = new Map(committed);
      const em = {
        getRepository: (entity: unknown) => repository(() => draft, entity),
      } as unknown as EntityManager;
      const result = await run(em);
      committed = draft;
      return result;
    },
  };

  return {
    repo: (entity: unknown) => ({
      ...repository(() => committed, entity),
      manager,
    }),
    rows: (entity: unknown) => committed.get(entity) ?? [],
  };
}

function setup(env: Record<string, string> = {}) {
  const db = buildDatabase();
  const config: Record<string, string> = {
    APP_URL: "https://app.example.com/",
    NODE_ENV: "production",
    ...env,
  };
  const sendEmail = jest.fn<
    Promise<void>,
    [{ to: string; confirmUrl: string }]
  >(() => Promise.resolve());
  const groups = { ensureSystemGroups: jest.fn(() => Promise.resolve()) };
  const statuses = { ensureSystemStatuses: jest.fn(() => Promise.resolve()) };
  const automations = {
    createRecommendedDeliveryAutomations: jest.fn(() => Promise.resolve()),
    createRecommendedPaymentAutomations: jest.fn(() => Promise.resolve()),
  };
  const billing = { ensureForWorkspace: jest.fn(() => Promise.resolve()) };

  const service = new RegistrationService(
    db.repo(RegistrationToken) as never,
    db.repo(User) as never,
    {
      hash: (password: string) => Promise.resolve(`hashed:${password}`),
    } as unknown as PasswordService,
    new RegistrationTokenCryptoService(),
    new InvitationTokenService(),
    { sendRegistrationConfirmationEmail: sendEmail } as never,
    { get: (key: string) => config[key] } as unknown as ConfigService,
    groups as never,
    statuses as never,
    automations as never,
    billing as never,
  );

  /** Reads the token from the last email, as the owner would. */
  const emailedToken = () => {
    const calls = sendEmail.mock.calls;
    const url = new URL(calls[calls.length - 1][0].confirmUrl);
    return url.searchParams.get("token") ?? "";
  };

  return {
    db,
    service,
    sendEmail,
    emailedToken,
    setupSteps: { groups, statuses, automations, billing },
  };
}

async function catchError(promise: Promise<unknown>): Promise<HttpException> {
  try {
    await promise;
  } catch (e) {
    return e as HttpException;
  }
  throw new Error("Expected the promise to reject");
}

const errorCode = (error: HttpException) =>
  (error.getResponse() as { code?: string }).code;

describe("RegistrationService", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  describe("startRegistration", () => {
    it("emails the link and never returns it in production", async () => {
      const { service, sendEmail, db } = setup();

      const response = await service.startRegistration(dto);

      expect(response).toEqual({ success: true });
      expect(sendEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "owner@example.com",
          firstName: "Олена",
          companyName: "Test Shop",
          confirmUrl: expect.stringMatching(
            /^https:\/\/app\.example\.com\/register\/confirm\?token=.+/,
          ) as string,
          expiresIn: "24 години",
          logoUrl: "https://app.example.com/logos/logo.png",
          supportEmail: "support@multisale.com",
        }),
      );
      expect(db.rows(User)).toHaveLength(0);
    });

    it("returns the link outside production", async () => {
      const { service, sendEmail } = setup({ NODE_ENV: "development" });

      const response = await service.startRegistration(dto);

      expect(response.confirmUrl).toBe(sendEmail.mock.calls[0][0].confirmUrl);
    });

    it("skips the email when SendGrid is disabled outside production", async () => {
      const { service, sendEmail } = setup({
        NODE_ENV: "development",
        SENDGRID_ENABLED: "false",
      });

      const response = await service.startRegistration(dto);

      expect(sendEmail).not.toHaveBeenCalled();
      expect(response.confirmUrl).toBeDefined();
    });

    it("still sends the email in production when SendGrid is disabled", async () => {
      const { service, sendEmail } = setup({ SENDGRID_ENABLED: "false" });

      await service.startRegistration(dto);

      expect(sendEmail).toHaveBeenCalledTimes(1);
    });

    it("rejects an email that is already in use", async () => {
      const { service, sendEmail, db } = setup();
      await db.repo(User).save({ email: "owner@example.com" });

      const error = await catchError(service.startRegistration(dto));

      expect(error).toBeInstanceOf(ConflictException);
      expect(sendEmail).not.toHaveBeenCalled();
      expect(db.rows(RegistrationToken)).toHaveLength(0);
    });

    it("reports an email failure and lets the owner submit again", async () => {
      const { service, sendEmail, emailedToken, db } = setup();
      sendEmail.mockRejectedValueOnce(new Error("SendGrid is down"));

      const error = await catchError(service.startRegistration(dto));

      expect(error).toBeInstanceOf(BadGatewayException);
      expect(errorCode(error)).toBe(REGISTRATION_ERROR_CODES.EMAIL_NOT_SENT);
      expect(db.rows(RegistrationToken)).toHaveLength(0);

      await service.startRegistration(dto);
      await service.confirmRegistration(emailedToken());
      expect(db.rows(User)).toHaveLength(1);
    });

    it("replaces the previous link only after the new one is sent", async () => {
      const { service, sendEmail, emailedToken } = setup();
      await service.startRegistration(dto);
      const firstToken = emailedToken();

      sendEmail.mockRejectedValueOnce(new Error("SendGrid is down"));
      await catchError(service.startRegistration(dto));
      await service.startRegistration(dto);
      const lastToken = emailedToken();

      const error = await catchError(service.confirmRegistration(firstToken));
      expect(errorCode(error)).toBe(REGISTRATION_ERROR_CODES.TOKEN_INVALID);
      await expect(
        service.confirmRegistration(lastToken),
      ).resolves.toBeDefined();
    });

    it("keeps the previous link when a repeated email fails", async () => {
      const { service, sendEmail, emailedToken } = setup();
      await service.startRegistration(dto);
      const firstToken = emailedToken();

      sendEmail.mockRejectedValueOnce(new Error("SendGrid is down"));
      await catchError(service.startRegistration(dto));

      await expect(
        service.confirmRegistration(firstToken),
      ).resolves.toBeDefined();
    });
  });

  describe("confirmRegistration", () => {
    it("creates the owner, the workspace and its defaults", async () => {
      const { service, emailedToken, db, setupSteps } = setup();
      await service.startRegistration(dto);

      const result = await service.confirmRegistration(emailedToken());

      expect(result.user.email).toBe("owner@example.com");
      expect(result.workspace.name).toBe("Test Shop");
      expect(result.member.roleSlug).toBe("owner");
      expect(db.rows(User)[0].passwordHash).toBe("hashed:test-password");
      expect(db.rows(WorkspaceMember)).toHaveLength(1);

      // Every step must join the transaction, or it could not be rolled back.
      const transactionManager = expect.objectContaining({
        getRepository: expect.any(Function) as unknown,
      }) as unknown;
      for (const step of [
        setupSteps.groups.ensureSystemGroups,
        setupSteps.statuses.ensureSystemStatuses,
        setupSteps.automations.createRecommendedDeliveryAutomations,
        setupSteps.automations.createRecommendedPaymentAutomations,
        setupSteps.billing.ensureForWorkspace,
      ]) {
        expect(step).toHaveBeenCalledWith(
          result.workspace.id,
          transactionManager,
        );
      }
    });

    it("rejects an unknown link", async () => {
      const { service } = setup();

      const error = await catchError(service.confirmRegistration("unknown"));

      expect(error).toBeInstanceOf(BadRequestException);
      expect(errorCode(error)).toBe(REGISTRATION_ERROR_CODES.TOKEN_INVALID);
    });

    it("rejects an expired link", async () => {
      const { service, emailedToken, db } = setup();
      await service.startRegistration(dto);

      jest.useFakeTimers({ now: Date.now() + 24 * 60 * 60 * 1000 + 1 });
      const error = await catchError(
        service.confirmRegistration(emailedToken()),
      );

      expect(errorCode(error)).toBe(REGISTRATION_ERROR_CODES.TOKEN_EXPIRED);
      expect(db.rows(User)).toHaveLength(0);
    });

    it("rejects a used link", async () => {
      const { service, emailedToken, db } = setup();
      await service.startRegistration(dto);
      await service.confirmRegistration(emailedToken());

      const error = await catchError(
        service.confirmRegistration(emailedToken()),
      );

      expect(errorCode(error)).toBe(REGISTRATION_ERROR_CODES.TOKEN_USED);
      expect(db.rows(User)).toHaveLength(1);
    });

    it("creates nothing when setup fails, and the same link works again", async () => {
      const { service, emailedToken, db, setupSteps } = setup();
      await service.startRegistration(dto);
      setupSteps.billing.ensureForWorkspace.mockRejectedValueOnce(
        new Error("Free plan template is not configured"),
      );

      await catchError(service.confirmRegistration(emailedToken()));

      for (const entity of [User, Workspace, WorkspaceRole, WorkspaceMember]) {
        expect(db.rows(entity)).toHaveLength(0);
      }

      await service.confirmRegistration(emailedToken());
      expect(db.rows(User)).toHaveLength(1);
      expect(db.rows(Workspace)).toHaveLength(1);
    });
  });
});
