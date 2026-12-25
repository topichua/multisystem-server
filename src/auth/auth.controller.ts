import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { FacebookOAuthService } from "./facebook-oauth.service";
import { InstagramOAuthService } from "./instagram-oauth.service";
import { TikTokOAuthService } from "./tiktok-oauth.service";
import { MeResponseDto } from "./dto/me-response.dto";
import { ChangePasswordRequestDto } from "./dto/change-password-request.dto";
import { ChangePasswordResponseDto } from "./dto/change-password-response.dto";
import { SetEmailRequestDto } from "./dto/set-email-request.dto";
import {
  UpdateAuthProfileRequestDto,
  hasAuthProfileUpdateField,
} from "./dto/update-auth-profile-request.dto";
import { UpdateAuthAvatarResponseDto } from "./dto/update-auth-avatar-response.dto";
import { FacebookOAuthStatusDto } from "./dto/facebook-oauth-status.dto";
import { LoginRequestDto } from "./dto/login-request.dto";
import { StartRegistrationRequestDto } from "./dto/start-registration-request.dto";
import { StartRegistrationResponseDto } from "./dto/start-registration-response.dto";
import { ConfirmRegistrationRequestDto } from "./dto/confirm-registration-request.dto";
import { ConfirmRegistrationResponseDto } from "./dto/confirm-registration-response.dto";
import { ForgotPasswordRequestDto } from "./dto/forgot-password-request.dto";
import { ForgotPasswordResponseDto } from "./dto/forgot-password-response.dto";
import { ResetPasswordRequestDto } from "./dto/reset-password-request.dto";
import { ResetPasswordResponseDto } from "./dto/reset-password-response.dto";
import { RegistrationService } from "./registration.service";
import { PasswordResetService } from "./password-reset.service";
import { JwtAuthGuard } from "./jwt-auth.guard";
import type { AuthUser } from "./types/auth-user.type";

type UploadedAvatarFile = {
  buffer: Buffer;
  mimetype?: string;
  originalname?: string;
};

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly facebookOAuth: FacebookOAuthService,
    private readonly instagramOAuth: InstagramOAuthService,
    private readonly tikTokOAuth: TikTokOAuthService,
    private readonly registration: RegistrationService,
    private readonly passwordReset: PasswordResetService,
  ) {}

  @Post("register/start")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Start workspace owner registration",
    description:
      "Creates a pending registration token and sends a confirmation email. " +
      "If the email cannot be sent, responds with 502 and `code: registration_email_not_sent`. " +
      "`confirmUrl` is returned only outside production. " +
      "Requires company name, owner name, email, mobile phone, and password. " +
      "Workspace and user are created only after POST /auth/register/confirm.",
  })
  @ApiBody({ type: StartRegistrationRequestDto })
  @ApiOkResponse({ type: StartRegistrationResponseDto })
  async startRegistration(
    @Body() dto: StartRegistrationRequestDto,
  ): Promise<StartRegistrationResponseDto> {
    return this.registration.startRegistration(dto);
  }

  @Post("register/confirm")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Confirm workspace owner registration",
    description:
      "Consumes the raw token from the email link and creates user, workspace (owner), and owner workspace member. " +
      "On a link problem responds with 400 and `code`: registration_token_invalid, registration_token_expired, or registration_token_used.",
  })
  @ApiBody({ type: ConfirmRegistrationRequestDto })
  @ApiOkResponse({ type: ConfirmRegistrationResponseDto })
  async confirmRegistration(
    @Body() dto: ConfirmRegistrationRequestDto,
  ): Promise<ConfirmRegistrationResponseDto> {
    return this.registration.confirmRegistration(dto.token);
  }

  @Post("forgot-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Request password reset email",
    description:
      "Sends a SendGrid reset email when an active user exists for the email. " +
      "Always returns success to avoid email enumeration.",
  })
  @ApiBody({ type: ForgotPasswordRequestDto })
  @ApiOkResponse({ type: ForgotPasswordResponseDto })
  async forgotPassword(
    @Body() dto: ForgotPasswordRequestDto,
  ): Promise<ForgotPasswordResponseDto> {
    return this.passwordReset.requestPasswordReset(dto.email);
  }

  @Post("reset-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Reset password with email token",
    description:
      "Consumes the raw token from the reset email link and sets a new password.",
  })
  @ApiBody({ type: ResetPasswordRequestDto })
  @ApiOkResponse({ type: ResetPasswordResponseDto })
  async resetPassword(
    @Body() dto: ResetPasswordRequestDto,
  ): Promise<ResetPasswordResponseDto> {
    return this.passwordReset.resetPassword(dto.token, dto.password);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Login (env admin or database user)",
    description:
      "Authenticates using ADMIN_EMAIL/ADMIN_PASSWORD from env or users table email/password, and returns a JWT with role super_admin.",
  })
  async login(@Body() dto: LoginRequestDto) {
    return this.authService.loginSuperAdmin(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearer")
  @ApiOperation({
    summary: "Current user profile and company",
    description:
      "Returns JWT claims plus full user row (without secrets), the latest company for this owner when applicable, " +
      "billing plan/subscription/entitlements, resolved workspace permissions/role, and `work_status` " +
      "for the active workspace membership (`accepting_new_chats` | `not_accepting_new_chats` | `break`). " +
      "Env super-admin login has no user/company rows (`work_status` is null).",
  })
  @ApiOkResponse({ type: MeResponseDto })
  async getAuth(
    @Req() req: Request & { user: AuthUser },
  ): Promise<MeResponseDto> {
    return this.authService.getMe(req.user);
  }

  @Patch("profile")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearer")
  @ApiOperation({
    summary: "Update current user profile",
    description:
      "Updates the authenticated user (JWT `sub` / user id). Accepts camelCase or snake_case field names. Only database users; env super-admin cannot use this.",
  })
  @ApiBody({ type: UpdateAuthProfileRequestDto })
  @ApiOkResponse({ type: MeResponseDto })
  async updateProfile(
    @Req() req: Request & { user: AuthUser },
    @Body() dto: UpdateAuthProfileRequestDto,
  ): Promise<MeResponseDto> {
    if (!hasAuthProfileUpdateField(dto)) {
      throw new BadRequestException("At least one profile field is required");
    }
    return this.authService.updateProfile(req.user, dto);
  }

  @Put("avatar")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearer")
  @UseInterceptors(
    FileInterceptor("image", {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  @ApiConsumes("multipart/form-data")
  @ApiOperation({
    summary: "Upload current user avatar",
    description:
      "Uploads an image to Cloudflare CDN, stores the URL on the user, and deletes the previous avatar from CDN when present.",
  })
  @ApiBody({
    description: "Multipart body with binary part `image`.",
    required: true,
    ...({
      content: {
        "multipart/form-data": {
          schema: {
            type: "object",
            required: ["image"],
            properties: {
              image: {
                type: "string",
                format: "binary",
                description: "Avatar image file (JPEG, PNG, WebP, …)",
              },
            },
          },
        },
      },
    } as Record<string, unknown>),
  })
  @ApiOkResponse({ type: UpdateAuthAvatarResponseDto })
  async updateAvatar(
    @Req() req: Request & { user: AuthUser },
    @UploadedFile() image?: UploadedAvatarFile,
  ): Promise<UpdateAuthAvatarResponseDto> {
    return this.authService.updateAvatar(req.user, image);
  }

  @Delete("avatar")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearer")
  @ApiOperation({
    summary: "Delete current user avatar",
    description:
      "Removes the avatar from Cloudflare CDN when present and clears it on the user. Idempotent: succeeds even if there is no avatar.",
  })
  @ApiOkResponse({ type: UpdateAuthAvatarResponseDto })
  async deleteAvatar(
    @Req() req: Request & { user: AuthUser },
  ): Promise<UpdateAuthAvatarResponseDto> {
    return this.authService.deleteAvatar(req.user);
  }

  @Post("change-password")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearer")
  @ApiOperation({
    summary: "Change current user password",
    description:
      "Requires the existing password and a new password. Uses the authenticated user id from JWT.",
  })
  @ApiBody({ type: ChangePasswordRequestDto })
  @ApiOkResponse({ type: ChangePasswordResponseDto })
  async changePassword(
    @Req() req: Request & { user: AuthUser },
    @Body() dto: ChangePasswordRequestDto,
  ): Promise<ChangePasswordResponseDto> {
    return this.authService.changePassword(req.user, dto);
  }

  @Post("set-email")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearer")
  @ApiOperation({
    summary: "Set current user email",
    description:
      "Updates email immediately (no confirmation email). Requires current password.",
  })
  @ApiBody({ type: SetEmailRequestDto })
  @ApiOkResponse({ type: MeResponseDto })
  async setEmail(
    @Req() req: Request & { user: AuthUser },
    @Body() dto: SetEmailRequestDto,
  ): Promise<MeResponseDto> {
    return this.authService.setEmail(req.user, dto);
  }

  @Get("facebook")
  @ApiOperation({
    summary: "Start Facebook Login for Instagram / Page tokens",
    description:
      "Redirects to Facebook OAuth. Open in a browser with ?jwt=… (paste access_token from POST /auth/login) or call with Authorization: Bearer …",
  })
  @ApiQuery({
    name: "jwt",
    required: false,
    description: "Access token from POST /auth/login (for browser address bar)",
  })
  async facebookOAuthStart(
    @Query("jwt") jwt: string | undefined,
    @Headers("authorization") authorization: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const url = await this.facebookOAuth.buildAuthorizeRedirectUrl(
      jwt,
      authorization,
    );
    res.redirect(HttpStatus.FOUND, url);
  }

  @Get("facebook/callback")
  @ApiOperation({
    summary: "Facebook OAuth redirect URI (Meta calls this with ?code=&state=)",
    description:
      "Completes Facebook Login against the correlation `sessionId` embedded in `state`. " +
      "Does not create the integration. Client should already be polling " +
      "GET /integrations/instagram/oauth/pages?sessionId=… until status becomes `select_page`. " +
      "This endpoint returns a simple HTML page so a popup window can be closed.",
  })
  @ApiQuery({ name: "code", required: false })
  @ApiQuery({ name: "state", required: false })
  @ApiQuery({ name: "error", required: false })
  @ApiQuery({ name: "error_description", required: false })
  async facebookOAuthCallback(
    @Query("code") code: string | undefined,
    @Query("state") state: string | undefined,
    @Query("error") error: string | undefined,
    @Query("error_description") errorDescription: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const result = await this.facebookOAuth.handleCallback(
        code,
        state,
        error,
        errorDescription,
      );
      const title =
        result.status === "failed"
          ? "Facebook Login failed"
          : "Facebook Login complete";
      const body =
        result.status === "failed"
          ? "Login failed. You can close this window and try again in the app."
          : "You can close this window and continue in the app.";
      res
        .status(HttpStatus.OK)
        .type("html")
        .send(
          `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title></head>` +
            `<body><p>${body}</p>` +
            `<script>window.close();</script></body></html>`,
        );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Facebook OAuth failed";
      res
        .status(HttpStatus.BAD_REQUEST)
        .type("html")
        .send(
          `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Facebook Login failed</title></head>` +
            `<body><p>${message}</p>` +
            `<script>window.close();</script></body></html>`,
        );
    }
  }

  @Get("facebook/status")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearer")
  @ApiOperation({
    summary: "Facebook / Instagram connection status (no tokens returned)",
  })
  @ApiOkResponse({ type: FacebookOAuthStatusDto })
  async facebookOAuthStatus(
    @Req() req: Request & { user: AuthUser },
  ): Promise<FacebookOAuthStatusDto> {
    const ownerId = Number(req.user?.userId);
    if (!Number.isInteger(ownerId) || ownerId <= 0) {
      throw new BadRequestException(
        "Current authorized user does not contain numeric owner id",
      );
    }
    return this.facebookOAuth.getStatusForOwner(ownerId);
  }

  @Get("instagram")
  @ApiOperation({
    summary: "Start Instagram Login (no Facebook Page)",
    description:
      "Business Login for Instagram (Instagram App ID + INSTAGRAM_REDIRECT_URI). " +
      "Prefer POST /integrations with auth_flow=instagram_login.",
  })
  @ApiQuery({
    name: "jwt",
    required: false,
    description: "Access token from POST /auth/login (for browser address bar)",
  })
  async instagramOAuthStart(
    @Query("jwt") jwt: string | undefined,
    @Headers("authorization") authorization: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const url = await this.instagramOAuth.buildAuthorizeRedirectUrl(
      jwt,
      authorization,
    );
    res.status(HttpStatus.FOUND).setHeader("Location", url).end();
  }

  @Get("instagram/continue")
  @ApiOperation({
    summary: "Bounce to Instagram Login (sets session cookie, then 302)",
    description:
      "Opened from POST /integrations `url`. Sets a cookie so callback still works " +
      "when Instagram appends `#_` and drops `state`.",
  })
  @ApiQuery({ name: "sessionId", required: true, format: "uuid" })
  async instagramOAuthContinue(
    @Query("sessionId") sessionId: string,
    @Res() res: Response,
  ): Promise<void> {
    const url =
      await this.instagramOAuth.getInstagramAuthorizeUrlForSession(sessionId);
    res.cookie("ig_oauth_sid", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: this.instagramOAuth.isHttpsRedirectUri(),
      path: "/",
      maxAge: 30 * 60 * 1000,
    });
    // Express `res.redirect()` percent-encodes Location and breaks Meta's
    // exact redirect_uri match (`http://…` must stay unencoded).
    res.status(HttpStatus.FOUND).setHeader("Location", url).end();
  }

  @Get("instagram/callback")
  @ApiOperation({
    summary: "Instagram Login redirect URI (Meta calls this with ?code=&state=)",
    description:
      "Completes Instagram Login: exchanges `code` for a token and upserts `instagram_integration` (`oauth_provider=instagram`). " +
      "Poll GET /integrations/instagram/oauth/pages?sessionId=… until `connected` (no Page picker / confirm).",
  })
  @ApiQuery({ name: "code", required: false })
  @ApiQuery({ name: "state", required: false })
  @ApiQuery({ name: "error", required: false })
  @ApiQuery({ name: "error_reason", required: false })
  @ApiQuery({ name: "error_description", required: false })
  async instagramOAuthCallback( 
    @Req() req: Request,
    @Query("code") code: string | undefined,
    @Query("state") state: string | undefined,
    @Query("error") error: string | undefined,
    @Query("error_reason") errorReason: string | undefined,
    @Query("error_description") errorDescription: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const result = await this.instagramOAuth.handleCallback(
        code,
        state,
        error,
        errorDescription,
        this.readCookie(req.headers.cookie, "ig_oauth_sid"),
        errorReason,
      );
      const title =
        result.status === "failed"
          ? "Instagram Login failed"
          : "Instagram Login complete";
      const body =
        result.status === "failed"
          ? "Login failed. You can close this window and try again in the app."
          : "You can close this window and continue in the app.";
      res
        .status(HttpStatus.OK)
        .type("html")
        .send(
          `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title></head>` +
            `<body><p>${body}</p>` +
            `<script>window.close();</script></body></html>`,
        );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Instagram Login failed";
      res
        .status(HttpStatus.BAD_REQUEST)
        .type("html")
        .send(
          `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Instagram Login failed</title></head>` +
            `<body><p>${message}</p>` +
            `<script>window.close();</script></body></html>`,
        );
    }
  }

  @Get("tiktok/callback")
  @ApiOperation({
    summary: "TikTok OAuth redirect URI (legacy popup / Instagram-style path)",
    description:
      "Prefer `GET /integrations/tiktok/callback` from the workspace connect flow. " +
      "Redirects to `APP_URL/settings/integrations/tiktok?status=success|error`.",
  })
  @ApiQuery({ name: "code", required: false })
  @ApiQuery({ name: "state", required: false })
  @ApiQuery({ name: "error", required: false })
  @ApiQuery({ name: "error_description", required: false })
  async tiktokOAuthCallback(
    @Query("code") code: string | undefined,
    @Query("state") state: string | undefined,
    @Query("error") error: string | undefined,
    @Query("error_description") errorDescription: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    let status: "success" | "error" = "error";
    try {
      const result = await this.tikTokOAuth.handleCallback(
        code,
        state,
        error,
        errorDescription,
      );
      status = result.status === "connected" ? "success" : "error";
    } catch {
      status = "error";
    }
    const base = (process.env.APP_URL ?? "").trim().replace(/\/$/, "");
    if (!base) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .type("html")
        .send("<p>APP_URL is not configured</p>");
      return;
    }
    res.redirect(302, `${base}/settings/integrations/tiktok?status=${status}`);
  }

  private readCookie(
    cookieHeader: string | undefined,
    name: string,
  ): string | undefined {
    if (!cookieHeader) {
      return undefined;
    }
    const prefix = `${name}=`;
    for (const part of cookieHeader.split(";")) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
    return undefined;
  }
}
