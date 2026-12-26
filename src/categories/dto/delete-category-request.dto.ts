import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Min, ValidateIf } from "class-validator";

export class DeleteCategoryRequestDto {
  @ApiPropertyOptional({
    nullable: true,
    description:
      "Category that receives the products of the deleted category and all its subcategories. " +
      "Pass `null` (or omit) to leave those products uncategorized.",
    example: 12,
  })
  @IsOptional()
  @ValidateIf(
    (o: { categoryId?: unknown }) =>
      o.categoryId !== undefined && o.categoryId !== null,
  )
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number | null;
}
