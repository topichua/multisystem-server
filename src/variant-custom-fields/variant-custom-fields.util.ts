import {
  ProductVariantCustomFieldValue,
  VariantCustomFieldType,
  WorkspaceVariantCustomField,
  WorkspaceVariantCustomFieldOption,
} from "../database/entities";

export type WorkspaceVariantCustomFieldWithOptions =
  WorkspaceVariantCustomField & {
    fieldOptions?: WorkspaceVariantCustomFieldOption[];
  };

export function getFieldOptionLabels(
  def: WorkspaceVariantCustomFieldWithOptions,
): string[] {
  return (def.fieldOptions ?? [])
    .filter((o) => o.archivedAt == null)
    .map((o) => o.label);
}

export type VariantCustomFieldValueInput = {
  fieldId: number;
  value: string;
};

export type VariantCustomFieldValueDto = {
  fieldId: number;
  key: string;
  /** Plain name (e.g. `Розмір`). */
  label: string;
  /** Optional name for the online store; null — use `label`. */
  displayName: string | null;
  group: { id: number; name: string } | null;
  type: VariantCustomFieldType;
  value: string;
  order: number;
};

type FieldWithGroup = Pick<WorkspaceVariantCustomField, "group">;

export function toFieldGroupRef(
  def: FieldWithGroup,
): { id: number; name: string } | null {
  return def.group ? { id: def.group.id, name: def.group.name } : null;
}

/** Name that stays clear outside its group, e.g. `Взуття:Розмір`. */
export function qualifyFieldName(def: FieldWithGroup, name: string): string {
  return def.group ? `${def.group.name}:${name}` : name;
}

export type VariantWithCustomFieldValues = {
  customFieldValues?: ProductVariantCustomFieldValue[];
};

export function customFieldValuesByFieldId(
  variant: VariantWithCustomFieldValues,
): Map<number, string> {
  return new Map(
    (variant.customFieldValues ?? []).map((row) => [row.fieldId, row.value]),
  );
}

/** Only custom fields with a non-empty stored value (workspace definition order). */
export function serializeVariantCustomFields(
  variant: VariantWithCustomFieldValues,
  definitions: WorkspaceVariantCustomField[],
): VariantCustomFieldValueDto[] {
  const defById = new Map(definitions.map((d) => [d.id, d]));
  const rows = [...(variant.customFieldValues ?? [])]
    .filter((row) => {
      const def = defById.get(row.fieldId);
      const value = row.value?.trim();
      return Boolean(def && value);
    })
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);

  return rows.map((row) => {
    const def = defById.get(row.fieldId)!;
    return {
      fieldId: def.id,
      key: def.key,
      label: def.label,
      displayName: def.displayName?.trim() || null,
      group: toFieldGroupRef(def),
      type: def.type,
      value: row.value.trim(),
      order: row.sortOrder,
    };
  });
}

export function buildVariantTitleFromFields(
  definitions: WorkspaceVariantCustomField[],
  variant: VariantWithCustomFieldValues,
): string | null {
  const defById = new Map(definitions.map((d) => [d.id, d]));
  const parts: string[] = [];
  const rows = [...(variant.customFieldValues ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id - b.id,
  );
  for (const row of rows) {
    const v = row.value?.trim();
    if (v && defById.has(row.fieldId)) {
      parts.push(v);
    }
  }
  return parts.length > 0 ? parts.join(" / ") : null;
}

export function buildVariantAttributesSnapshot(
  definitions: WorkspaceVariantCustomField[],
  variant: VariantWithCustomFieldValues,
): Record<string, string> {
  const defById = new Map(definitions.map((d) => [d.id, d.key]));
  const out: Record<string, string> = {};
  for (const row of variant.customFieldValues ?? []) {
    const key = defById.get(row.fieldId);
    const value = row.value?.trim();
    if (key && value) {
      out[key] = value;
    }
  }
  return out;
}

export function resolveVariantCustomFieldValues(
  definitions: WorkspaceVariantCustomFieldWithOptions[],
  input: {
    customFields?: VariantCustomFieldValueInput[];
  },
): VariantCustomFieldValueInput[] {
  const defById = new Map(definitions.map((d) => [d.id, d]));
  const out: VariantCustomFieldValueInput[] = [];

  for (const item of input.customFields ?? []) {
    const def = defById.get(item.fieldId);
    if (!def) {
      throw new Error(`Unknown custom field id ${item.fieldId}`);
    }
    const value = item.value?.trim() ?? "";
    if (!value) {
      continue;
    }
    if (value.length > 128) {
      throw new Error(`Custom field "${def.key}" value is too long`);
    }
    if (def.type === VariantCustomFieldType.options) {
      const allowed = getFieldOptionLabels(def).map((o) => o.trim());
      const normalizedValue = value.toLowerCase();
      const allowedNormalized = allowed.map((o) => o.toLowerCase());
      if (
        allowed.length > 0 &&
        !allowed.includes(value) &&
        !allowedNormalized.includes(normalizedValue)
      ) {
        throw new Error(
          `Custom field "${def.key}" value must be one of: ${allowed.join(", ")}`,
        );
      }
    }
    out.push({ fieldId: def.id, value });
  }

  return out;
}

export function colorSizeSpecToFieldValues(
  definitions: WorkspaceVariantCustomField[],
  spec: { color: string | null; size: string | null },
): VariantCustomFieldValueInput[] {
  const defByKey = new Map(definitions.map((d) => [d.key, d]));
  const out: VariantCustomFieldValueInput[] = [];
  const color = spec.color?.trim();
  const size = spec.size?.trim();
  if (color) {
    const def = defByKey.get("color");
    if (def) {
      out.push({ fieldId: def.id, value: color });
    }
  }
  if (size) {
    const def = defByKey.get("size");
    if (def) {
      out.push({ fieldId: def.id, value: size });
    }
  }
  return out;
}
