import { MigrationInterface, QueryRunner } from "typeorm";

/** Library group labels at the time of this migration. Do not import them: they may change. */
const LIBRARY_GROUP_LABELS = [
  "Одяг",
  "Взуття",
  "Сумки",
  "Меблі",
  "Електроніка",
  "Автотовари",
  "Прикраси",
  "Продукти харчування",
  "Косметика",
];

type FieldRow = { id: number; workspaceId: number; label: string };

export type FieldGroupMove = {
  fieldId: number;
  workspaceId: number;
  groupName: string;
  label: string;
};

const normalize = (value: string) => value.trim().toLowerCase();

/**
 * Picks fields named `{library group}:{name}`. When two fields would get the same
 * name in one group, only the first one moves and the other keeps its full name.
 */
export function planFieldGroupMoves(rows: FieldRow[]): FieldGroupMove[] {
  const groupByPrefix = new Map(
    LIBRARY_GROUP_LABELS.map((label) => [normalize(label), label]),
  );
  const taken = new Set<string>();
  const moves: FieldGroupMove[] = [];

  for (const row of [...rows].sort((a, b) => a.id - b.id)) {
    const colon = row.label.indexOf(":");
    if (colon < 0) continue;
    const groupName = groupByPrefix.get(normalize(row.label.slice(0, colon)));
    const label = row.label.slice(colon + 1).trim();
    if (!groupName || !label) continue;

    const slot = JSON.stringify([row.workspaceId, groupName, normalize(label)]);
    if (taken.has(slot)) continue;
    taken.add(slot);
    moves.push({
      fieldId: row.id,
      workspaceId: row.workspaceId,
      groupName,
      label,
    });
  }
  return moves;
}

export class VariantCustomFieldGroups1744200000196 implements MigrationInterface {
  name = "VariantCustomFieldGroups1744200000196";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "workspace_variant_custom_field_group" (
        "id" SERIAL NOT NULL,
        "workspace_id" integer NOT NULL,
        "name" character varying(64) NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_workspace_variant_custom_field_group" PRIMARY KEY ("id"),
        CONSTRAINT "FK_wvcf_group_workspace_id"
          FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_wvcf_group_workspace_id"
      ON "workspace_variant_custom_field_group" ("workspace_id")
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_wvcf_group_workspace_name_ci"
      ON "workspace_variant_custom_field_group" ("workspace_id", lower(btrim("name")))
    `);
    // NO ACTION, not RESTRICT: deleting a workspace cascades to both tables.
    await queryRunner.query(`
      ALTER TABLE "workspace_variant_custom_field"
        ADD COLUMN "group_id" integer NULL,
        ADD CONSTRAINT "FK_workspace_variant_custom_field_group_id"
          FOREIGN KEY ("group_id")
          REFERENCES "workspace_variant_custom_field_group"("id")
          ON DELETE NO ACTION
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_workspace_variant_custom_field_group_id"
      ON "workspace_variant_custom_field" ("group_id")
    `);

    const rows = (await queryRunner.query(`
      SELECT "id", "workspace_id" AS "workspaceId", "label"
      FROM "workspace_variant_custom_field"
      WHERE "label" LIKE '%:%'
    `)) as FieldRow[];

    const groupIds = new Map<string, number>();
    for (const move of planFieldGroupMoves(rows)) {
      const groupKey = `${move.workspaceId}:${move.groupName}`;
      let groupId = groupIds.get(groupKey);
      if (groupId === undefined) {
        const [group] = (await queryRunner.query(
          `INSERT INTO "workspace_variant_custom_field_group" ("workspace_id", "name")
           VALUES ($1, $2) RETURNING "id"`,
          [move.workspaceId, move.groupName],
        )) as { id: number }[];
        groupId = group.id;
        groupIds.set(groupKey, groupId);
      }
      await queryRunner.query(
        `UPDATE "workspace_variant_custom_field"
         SET "group_id" = $1, "label" = $2 WHERE "id" = $3`,
        [groupId, move.label, move.fieldId],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "workspace_variant_custom_field" f
      SET "label" = left(g."name" || ':' || f."label", 128)
      FROM "workspace_variant_custom_field_group" g
      WHERE g."id" = f."group_id"
    `);
    await queryRunner.query(`
      ALTER TABLE "workspace_variant_custom_field" DROP COLUMN "group_id"
    `);
    await queryRunner.query(
      `DROP TABLE "workspace_variant_custom_field_group"`,
    );
  }
}
