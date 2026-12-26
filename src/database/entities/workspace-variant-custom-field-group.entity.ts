import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Workspace } from "./workspace.entity";

/**
 * Optional group of product fields (e.g. `Взуття`). Not related to product categories.
 * Case-insensitive uniqueness per workspace: `UQ_wvcf_group_workspace_name_ci` in migrations.
 */
@Entity({ name: "workspace_variant_custom_field_group" })
@Index("IDX_wvcf_group_workspace_id", ["workspaceId"])
export class WorkspaceVariantCustomFieldGroup {
  @PrimaryGeneratedColumn({ name: "id" })
  id: number;

  @Column({ name: "workspace_id", type: "int" })
  workspaceId: number;

  @ManyToOne(() => Workspace, { onDelete: "CASCADE" })
  @JoinColumn({ name: "workspace_id" })
  workspace: Workspace;

  @Column({ type: "varchar", length: 64 })
  name: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;
}
