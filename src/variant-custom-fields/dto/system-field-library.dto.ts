import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { VariantCustomFieldType } from "../../database/entities/variant-custom-field-type.enum";
import { VariantCustomFieldDefinitionDto } from "./variant-custom-field-definition.dto";

export class SystemFieldLibraryOptionDto {
  @ApiProperty({ example: "Червоний" })
  label: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      "Color of the option (`#RRGGBB`). Only for known colors of a color field; otherwise null.",
    example: "#D92027",
  })
  hex: string | null;
}

export class SystemFieldLibraryFieldDto {
  @ApiProperty({ example: "color" })
  key: string;

  @ApiProperty({ example: "Колір" })
  label: string;

  @ApiProperty({
    description: "UI label with type, e.g. «Колір (список)».",
    example: "Колір (список)",
  })
  displayLabel: string;

  @ApiProperty({ enum: VariantCustomFieldType })
  type: VariantCustomFieldType;

  @ApiProperty({
    description: "`список` for options, `текст` for text.",
    example: "список",
  })
  typeLabel: string;

  @ApiProperty({ type: [String], example: ["Чорний", "Білий"] })
  options: string[];

  @ApiProperty({
    type: [SystemFieldLibraryOptionDto],
    description: "The same options, in the same order, with their colors.",
  })
  optionDetails: SystemFieldLibraryOptionDto[];

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  sortOrder: number;

  @ApiProperty({
    description:
      "True when this workspace already has a field with the same key (UI «є»).",
  })
  alreadyInstalled: boolean;

  @ApiPropertyOptional({
    nullable: true,
    description: "Workspace field id when alreadyInstalled.",
  })
  workspaceFieldId: number | null;
}

export class SystemFieldLibraryGroupDto {
  @ApiProperty({ example: "shoes" })
  key: string;

  @ApiProperty({ example: "Взуття" })
  label: string;

  @ApiProperty({
    description: "Icon id for the frontend (clothing, shoes, bags, …).",
    example: "shoes",
  })
  icon: string;

  @ApiProperty({
    description: "Number of fields in this category (accordion badge).",
    example: 3,
  })
  fieldCount: number;

  @ApiProperty()
  sortOrder: number;

  @ApiProperty({ type: [SystemFieldLibraryFieldDto] })
  fields: SystemFieldLibraryFieldDto[];
}

export class SystemFieldLibraryListResponseDto {
  @ApiProperty()
  workspaceId: number;

  @ApiProperty({
    type: [SystemFieldLibraryFieldDto],
    description:
      "Top-level templates above category accordion (e.g. Колір) — matches UI «ДОДАТИ ПОЛЕ З ШАБЛОНУ».",
  })
  featured: SystemFieldLibraryFieldDto[];

  @ApiProperty({ type: [SystemFieldLibraryGroupDto] })
  groups: SystemFieldLibraryGroupDto[];
}

export class InstallSystemFieldLibraryRequestDto {
  @ApiProperty({
    example: "shoe_size",
    description: "System library field key to install into this workspace.",
  })
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @Matches(/^[a-z][a-z0-9_]{0,63}$/, {
    message: "key must be lowercase snake_case (e.g. color)",
  })
  key: string;

  @ApiPropertyOptional({
    example: "shoes",
    description:
      "Category the user installed from (Одяг / Взуття / …). " +
      "The field goes to the workspace group with the same name, created if needed. " +
      "Omit to use the field's own category. Fields shared by several categories (`color`) are installed without a group.",
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @Matches(/^[a-z][a-z0-9_]{0,63}$/)
  groupKey?: string;
}

export class InstallSystemFieldLibraryResponseDto {
  @ApiProperty({ type: VariantCustomFieldDefinitionDto })
  field: VariantCustomFieldDefinitionDto;

  @ApiPropertyOptional({
    nullable: true,
    description:
      "Library category whose workspace group the field was put in; null when installed without a group.",
    example: "shoes",
  })
  groupKey: string | null;
}

export class InstallSystemFieldLibraryGroupRequestDto {
  @ApiProperty({
    example: "jewelry",
    description: "System library group key (Одяг / Взуття / Прикраси / …).",
  })
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @Matches(/^[a-z][a-z0-9_]{0,63}$/, {
    message: "groupKey must be lowercase snake_case (e.g. jewelry)",
  })
  groupKey: string;
}

export class InstallSystemFieldLibraryGroupSkippedDto {
  @ApiProperty({ example: "jewelry_color" })
  key: string;

  @ApiProperty({
    description: "Existing workspace field id.",
  })
  workspaceFieldId: number;

  @ApiProperty({
    enum: ["already_installed", "name_taken"],
    description:
      "`already_installed`: the workspace has a field with this key. " +
      "`name_taken`: the group already has another field with this name.",
  })
  reason: "already_installed" | "name_taken";
}

export class InstallSystemFieldLibraryGroupResponseDto {
  @ApiProperty({ example: "jewelry" })
  groupKey: string;

  @ApiProperty({
    type: [VariantCustomFieldDefinitionDto],
    description: "Fields created in this request.",
  })
  installed: VariantCustomFieldDefinitionDto[];

  @ApiProperty({
    type: [InstallSystemFieldLibraryGroupSkippedDto],
    description: "Library fields that already existed in the workspace.",
  })
  skipped: InstallSystemFieldLibraryGroupSkippedDto[];
}
