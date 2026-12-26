import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

/** Group reference inside field responses. */
export class VariantCustomFieldGroupRefDto {
  @ApiProperty()
  id!: number;

  @ApiProperty({ example: "Взуття" })
  name!: string;
}

export class VariantCustomFieldGroupDto extends VariantCustomFieldGroupRefDto {
  @ApiProperty({
    description:
      "Fields in the group, including archived ones. Only a group with 0 fields can be deleted.",
  })
  fieldCount!: number;
}

export class VariantCustomFieldGroupsListResponseDto {
  @ApiProperty()
  workspaceId!: number;

  @ApiProperty({ type: [VariantCustomFieldGroupDto] })
  items!: VariantCustomFieldGroupDto[];
}

export class VariantCustomFieldGroupRequestDto {
  @ApiProperty({
    example: "Взуття",
    description: "Unique in the workspace, ignoring case and outer spaces.",
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  name!: string;
}
