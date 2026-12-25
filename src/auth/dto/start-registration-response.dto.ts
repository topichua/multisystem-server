import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class StartRegistrationResponseDto {
  @ApiProperty({ example: true })
  success: true;

  @ApiPropertyOptional({
    description:
      "Confirmation URL with the raw token (`token` query param). " +
      "Returned only outside production for local testing.",
    example: "https://app.example.com/register/confirm?token=…",
  })
  confirmUrl?: string;
}
