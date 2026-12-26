import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Put,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import type { AuthUser } from "../auth/types/auth-user.type";
import {
  CreateVariantCustomFieldDto,
  UpdateVariantCustomFieldDto,
} from "./dto/variant-custom-field-request.dto";
import {
  VariantCustomFieldGroupDto,
  VariantCustomFieldGroupRequestDto,
  VariantCustomFieldGroupsListResponseDto,
} from "./dto/variant-custom-field-group.dto";
import {
  VariantCustomFieldOptionDto,
  VariantCustomFieldOptionRequestDto,
} from "./dto/variant-custom-field-option.dto";
import {
  VariantCustomFieldDefinitionDto,
  VariantCustomFieldsListResponseDto,
} from "./dto/variant-custom-field-definition.dto";
import { VariantCustomFieldUsageDto } from "./dto/variant-custom-field-usage.dto";
import {
  InstallSystemFieldLibraryGroupRequestDto,
  InstallSystemFieldLibraryGroupResponseDto,
  InstallSystemFieldLibraryRequestDto,
  InstallSystemFieldLibraryResponseDto,
  SystemFieldLibraryListResponseDto,
} from "./dto/system-field-library.dto";
import { VariantCustomFieldsService } from "./variant-custom-fields.service";

@ApiTags("workspace")
@ApiBearerAuth("bearer")
@UseGuards(JwtAuthGuard)
@Controller("workspace/variant-custom-fields")
export class VariantCustomFieldsController {
  constructor(private readonly fields: VariantCustomFieldsService) {}

  @Get()
  @ApiOperation({
    summary: "List variant custom field definitions for the workspace",
    description:
      "Returns workspace-configured variant attributes (e.g. Color, Size), including archived. " +
      "Install system proposals via GET/POST …/library. " +
      "Options are returned as `{ id, label, archivedAt }` objects. " +
      "Product variants use customFields: [{ field: { id? | name?, type? }, value }].",
  })
  @ApiOkResponse({ type: VariantCustomFieldsListResponseDto })
  list(
    @Req() req: { user?: AuthUser },
  ): Promise<VariantCustomFieldsListResponseDto> {
    return this.fields.listForOwner(this.requireOwnerId(req));
  }

  @Get("library")
  @ApiOperation({
    summary: "List system characteristic library",
    description:
      "Shape for «ДОДАТИ ПОЛЕ З ШАБЛОНУ»: `featured` (e.g. Колір) + `groups` " +
      "(Одяг, Взуття, …) with `icon`, `fieldCount`, and fields (`displayLabel`, `alreadyInstalled` / «є»). " +
      "Install with POST /workspace/variant-custom-fields/library/install `{ key }`.",
  })
  @ApiOkResponse({ type: SystemFieldLibraryListResponseDto })
  listLibrary(
    @Req() req: { user?: AuthUser },
  ): Promise<SystemFieldLibraryListResponseDto> {
    return this.fields.listSystemLibraryForOwner(this.requireOwnerId(req));
  }

  @Post("library/install")
  @ApiOperation({
    summary: "Install a system library field into the workspace",
    description:
      "Creates the characteristic (and default options) from the system library, " +
      "in the workspace group of its category. Fields shared by several categories (`color`) get no group. " +
      "Conflicts if the workspace already has the same `key`. " +
      "To install a full category, use POST …/library/install-group.",
  })
  @ApiCreatedResponse({ type: InstallSystemFieldLibraryResponseDto })
  installLibrary(
    @Req() req: { user?: AuthUser },
    @Body() dto: InstallSystemFieldLibraryRequestDto,
  ): Promise<InstallSystemFieldLibraryResponseDto> {
    return this.fields.installSystemLibraryFieldForOwner(
      this.requireOwnerId(req),
      dto,
    );
  }

  @Post("library/install-group")
  @ApiOperation({
    summary: "Install all fields from a system library group",
    description:
      "Installs every field in the category (e.g. `jewelry`, `food`). " +
      "Keys and names that already exist in the workspace are skipped and listed in `skipped`.",
  })
  @ApiCreatedResponse({ type: InstallSystemFieldLibraryGroupResponseDto })
  installLibraryGroup(
    @Req() req: { user?: AuthUser },
    @Body() dto: InstallSystemFieldLibraryGroupRequestDto,
  ): Promise<InstallSystemFieldLibraryGroupResponseDto> {
    return this.fields.installSystemLibraryGroupForOwner(
      this.requireOwnerId(req),
      dto,
    );
  }

  @Get("groups")
  @ApiOperation({ summary: "List field groups of the workspace" })
  @ApiOkResponse({ type: VariantCustomFieldGroupsListResponseDto })
  listGroups(
    @Req() req: { user?: AuthUser },
  ): Promise<VariantCustomFieldGroupsListResponseDto> {
    return this.fields.listGroupsForOwner(this.requireOwnerId(req));
  }

  @Post("groups")
  @ApiOperation({
    summary: "Create a field group",
    description: "409 with `code: field_group_name_taken` for a duplicate.",
  })
  @ApiCreatedResponse({ type: VariantCustomFieldGroupDto })
  createGroup(
    @Req() req: { user?: AuthUser },
    @Body() dto: VariantCustomFieldGroupRequestDto,
  ): Promise<VariantCustomFieldGroupDto> {
    return this.fields.createGroupForOwner(this.requireOwnerId(req), dto.name);
  }

  @Patch("groups/:groupId")
  @ApiOperation({
    summary: "Rename a field group",
    description: "409 with `code: field_group_name_taken` for a duplicate.",
  })
  @ApiOkResponse({ type: VariantCustomFieldGroupDto })
  renameGroup(
    @Req() req: { user?: AuthUser },
    @Param("groupId", ParseIntPipe) groupId: number,
    @Body() dto: VariantCustomFieldGroupRequestDto,
  ): Promise<VariantCustomFieldGroupDto> {
    return this.fields.renameGroupForOwner(
      this.requireOwnerId(req),
      groupId,
      dto.name,
    );
  }

  @Delete("groups/:groupId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiOperation({
    summary: "Delete an empty field group",
    description:
      "409 with `code: field_group_not_empty` while the group has fields, including archived ones.",
  })
  deleteGroup(
    @Req() req: { user?: AuthUser },
    @Param("groupId", ParseIntPipe) groupId: number,
  ): Promise<void> {
    return this.fields.deleteGroupForOwner(this.requireOwnerId(req), groupId);
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get custom field usage statistics",
    description:
      "Returns usage statistics for a workspace variant custom field. " +
      "Option fields return all options and how many products use each option. " +
      "Text fields return top 10 text values by usage count plus the total number of products using the field.",
  })
  @ApiOkResponse({ type: VariantCustomFieldUsageDto })
  usage(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
  ): Promise<VariantCustomFieldUsageDto> {
    return this.fields.getUsageForOwner(this.requireOwnerId(req), id);
  }

  @Post()
  @ApiOperation({
    summary: "Create a custom field",
    description:
      "409 with `code: field_name_taken` when the group (or the fields without a group) already has this name.",
  })
  @ApiCreatedResponse({ type: VariantCustomFieldDefinitionDto })
  create(
    @Req() req: { user?: AuthUser },
    @Body() dto: CreateVariantCustomFieldDto,
  ): Promise<VariantCustomFieldDefinitionDto> {
    return this.fields.createForOwner(this.requireOwnerId(req), dto);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Update a custom field or move it to another group",
    description:
      "409 with `code: field_name_taken` when the target group already has this name.",
  })
  @ApiOkResponse({ type: VariantCustomFieldDefinitionDto })
  update(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateVariantCustomFieldDto,
  ): Promise<VariantCustomFieldDefinitionDto> {
    return this.fields.updateForOwner(this.requireOwnerId(req), id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiOperation({
    summary: "Hard-delete a custom field definition",
    description:
      "Allowed only when the field has no variant usages. " +
      "If it is in use, archive it instead via POST /:id/archive.",
  })
  delete(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
  ): Promise<void> {
    return this.fields.deleteForOwner(this.requireOwnerId(req), id);
  }

  @Post(":id/archive")
  @ApiOkResponse({ type: VariantCustomFieldDefinitionDto })
  @ApiOperation({
    summary: "Archive a custom field",
    description:
      "Archives the field and all of its list options. Archived fields/options are hidden from active catalogs.",
  })
  archive(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
  ): Promise<VariantCustomFieldDefinitionDto> {
    return this.fields.archiveForOwner(this.requireOwnerId(req), id);
  }

  @Post(":id/unarchive")
  @ApiOkResponse({ type: VariantCustomFieldDefinitionDto })
  @ApiOperation({
    summary: "Unarchive a custom field",
    description:
      "Restores the field. Options stay archived until unarchived individually.",
  })
  unarchive(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
  ): Promise<VariantCustomFieldDefinitionDto> {
    return this.fields.unarchiveForOwner(this.requireOwnerId(req), id);
  }

  @Post(":id/option")
  @ApiCreatedResponse({ type: VariantCustomFieldOptionDto })
  createOption(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: VariantCustomFieldOptionRequestDto,
  ): Promise<VariantCustomFieldOptionDto> {
    return this.fields
      .addOptionForOwner(this.requireOwnerId(req), id, dto.label)
      .then((r) => ({
        id: r.id,
        label: r.label,
        archivedAt: r.archivedAt?.toISOString() ?? null,
      }));
  }

  @Put(":id/option/:optionId")
  @ApiOkResponse({ type: VariantCustomFieldOptionDto })
  updateOption(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
    @Param("optionId", ParseIntPipe) optionId: number,
    @Body() dto: VariantCustomFieldOptionRequestDto,
  ): Promise<VariantCustomFieldOptionDto> {
    return this.fields
      .updateOptionForOwner(this.requireOwnerId(req), id, optionId, dto.label)
      .then((r) => ({
        id: r.id,
        label: r.label,
        archivedAt: r.archivedAt?.toISOString() ?? null,
      }));
  }

  @Post(":id/option/:optionId/archive")
  @ApiOkResponse({ type: VariantCustomFieldOptionDto })
  @ApiOperation({ summary: "Archive a list option" })
  archiveOption(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
    @Param("optionId", ParseIntPipe) optionId: number,
  ): Promise<VariantCustomFieldOptionDto> {
    return this.fields.archiveOptionForOwner(
      this.requireOwnerId(req),
      id,
      optionId,
    );
  }

  @Post(":id/option/:optionId/unarchive")
  @ApiOkResponse({ type: VariantCustomFieldOptionDto })
  @ApiOperation({
    summary: "Unarchive a list option",
    description: "Fails if the parent field is still archived.",
  })
  unarchiveOption(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
    @Param("optionId", ParseIntPipe) optionId: number,
  ): Promise<VariantCustomFieldOptionDto> {
    return this.fields.unarchiveOptionForOwner(
      this.requireOwnerId(req),
      id,
      optionId,
    );
  }

  @Delete(":id/option/:optionId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiOperation({
    summary: "Hard-delete a list option",
    description:
      "Allowed only when unused. If in use, archive via POST /:id/option/:optionId/archive.",
  })
  deleteOption(
    @Req() req: { user?: AuthUser },
    @Param("id", ParseIntPipe) id: number,
    @Param("optionId", ParseIntPipe) optionId: number,
  ): Promise<void> {
    return this.fields.deleteOptionForOwner(
      this.requireOwnerId(req),
      id,
      optionId,
    );
  }

  private requireOwnerId(req: { user?: AuthUser }): number {
    const ownerId = Number(req.user?.userId);
    if (!Number.isInteger(ownerId) || ownerId <= 0) {
      throw new BadRequestException(
        "Current authorized user does not contain numeric owner id",
      );
    }
    return ownerId;
  }
}
