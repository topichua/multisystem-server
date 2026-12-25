import type { ConfigService } from "@nestjs/config";
import { SENDGRID_REGISTRATION_TEMPLATE_ID } from "./sendgrid.constants";
import { SendgridService } from "./sendgrid.service";

const sendMock = jest.fn((message: unknown) => Promise.resolve(message));

jest.mock("@sendgrid/mail", () => ({
  __esModule: true,
  default: {
    setApiKey: jest.fn(),
    send: (message: unknown) => sendMock(message),
  },
}));

describe("SendgridService", () => {
  it("fills every variable of the registration template", async () => {
    const config: Record<string, string> = {
      SENDGRID_API_KEY: "test",
      SENDGRID_FROM_EMAIL: "from@example.com",
    };
    const service = new SendgridService({
      get: (key: string) => config[key],
    } as unknown as ConfigService);

    await service.sendRegistrationConfirmationEmail({
      to: "owner@example.com",
      firstName: "Олена",
      companyName: "Test Shop",
      confirmUrl: "https://app.example.com/register/confirm?token=t",
      expiresIn: "24 години",
      logoUrl: "https://app.example.com/logos/logo.png",
      supportEmail: "support@example.com",
    });

    expect(sendMock).toHaveBeenCalledWith({
      to: "owner@example.com",
      from: "from@example.com",
      templateId: SENDGRID_REGISTRATION_TEMPLATE_ID,
      dynamicTemplateData: {
        first_name: "Олена",
        company_name: "Test Shop",
        email: "owner@example.com",
        confirm_url: "https://app.example.com/register/confirm?token=t",
        expires_in: "24 години",
        logo_url: "https://app.example.com/logos/logo.png",
        support_email: "support@example.com",
      },
    });
  });
});
