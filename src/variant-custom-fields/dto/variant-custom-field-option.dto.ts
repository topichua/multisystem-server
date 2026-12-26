import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class VariantCustomFieldOptionDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  label!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      "Color of the option (`#RRGGBB`). Only for known colors of a color field; otherwise null.",
    example: "#D92027",
  })
  hex!: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: "ISO timestamp when archived; null if active",
  })
  archivedAt!: string | null;
}

export class VariantCustomFieldOptionRequestDto {
  @ApiProperty({ description: "Option label" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value,
  )
  label!: string;
}
