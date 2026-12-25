/** Returned as `code` in the error body so the client can choose the right message. */
export const REGISTRATION_ERROR_CODES = {
  EMAIL_NOT_SENT: "registration_email_not_sent",
  TOKEN_INVALID: "registration_token_invalid",
  TOKEN_EXPIRED: "registration_token_expired",
  TOKEN_USED: "registration_token_used",
} as const;
