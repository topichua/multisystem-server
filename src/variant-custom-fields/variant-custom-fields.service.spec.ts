import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  NotFoundException,
} from "@nestjs/common";
import type { EntityManager } from "typeorm";
import {
  ProductVariantCustomFieldValue,
  VariantCustomFieldType,
  WorkspaceVariantCustomField,
  WorkspaceVariantCustomFieldGroup,
  WorkspaceVariantCustomFieldOption,
} from "../database/entities";
import { VariantCustomFieldApiType } from "./dto/variant-custom-field-api-type.enum";
import { VARIANT_CUSTOM_FIELD_ERROR_CODES as CODES } from "./variant-custom-field-error-codes";
import { VariantCustomFieldsService } from "./variant-custom-fields.service";

type Row = Record<string, unknown> & { id: number };

const OWNER = 5;
const { options, text } = VariantCustomFieldType;

function setup() {
  const tables = new Map<unknown, Row[]>();
  let nextId = 1;
  const rowsOf = (entity: unknown) => {
    if (!tables.has(entity)) tables.set(entity, []);
    return tables.get(entity)!;
  };
  // `IsNull()` is the only operator these paths use.
  const matches = (row: Row, where: Record<string, unknown> = {}) =>
    Object.entries(where).every(([key, expected]) =>
      (expected as { type?: string } | null)?.type === "isNull"
        ? row[key] == null
        : row[key] === expected,
    );
  const load = (entity: unknown, row: Row): Row =>
    entity === WorkspaceVariantCustomField
      ? {
          ...row,
          group:
            rowsOf(WorkspaceVariantCustomFieldGroup).find(
              (g) => g.id === row.groupId,
            ) ?? null,
          fieldOptions: rowsOf(WorkspaceVariantCustomFieldOption).filter(
            (o) => o.fieldId === row.id,
          ),
        }
      : { ...row };

  const repository = (entity: unknown) => {
    const find = (query: { where?: Record<string, unknown> } = {}) =>
      rowsOf(entity)
        .filter((row) => matches(row, query.where))
        .map((row) => load(entity, row));
    return {
      manager,
      create: (value: Row) => ({ ...value }),
      save: (value: Row) => {
        const saved = { ...value, id: value.id ?? nextId++ };
        const rows = rowsOf(entity);
        const index = rows.findIndex((row) => row.id === saved.id);
        if (index < 0) rows.push(saved);
        else rows[index] = saved;
        return Promise.resolve(saved);
      },
      find: (query: object) => Promise.resolve(find(query)),
      findOne: (query: object) => Promise.resolve(find(query)[0] ?? null),
      count: (query: object) => Promise.resolve(find(query).length),
      maximum: (column: string, where: Record<string, unknown>) => {
        const values = find({ where }).map((row) => row[column] as number);
        return Promise.resolve(values.length ? Math.max(...values) : null);
      },
      update: (id: number, value: object) => {
        const row = rowsOf(entity).find((r) => r.id === id);
        return Promise.resolve(row && Object.assign(row, value));
      },
      remove: (value: Row) => {
        tables.set(
          entity,
          rowsOf(entity).filter((row) => row.id !== value.id),
        );
        return Promise.resolve(value);
      },
      // Option lookup by label.
      createQueryBuilder: () => {
        const params: Record<string, unknown> = {};
        const builder = {
          where: (_sql: string, p: object) => (
            Object.assign(params, p),
            builder
          ),
          andWhere: (_sql: string, p: object) => (
            Object.assign(params, p),
            builder
          ),
          getOne: () =>
            Promise.resolve(
              rowsOf(entity).find(
                (row) =>
                  row.fieldId === params.fieldId &&
                  String(row.label).trim().toLowerCase() === params.normalized,
              ) ?? null,
            ),
        };
        return builder;
      },
    };
  };
  const query = jest.fn().mockResolvedValue([]);
  const manager = {
    query,
    getRepository: (entity: unknown) => repository(entity),
    transaction: <T>(run: (em: EntityManager) => Promise<T>) =>
      run(manager as unknown as EntityManager),
  };

  const authz = {
    requireRead: jest.fn().mockResolvedValue(undefined),
    requireCharacteristicsManage: jest.fn().mockResolvedValue(undefined),
  };
  const service = new VariantCustomFieldsService(
    repository(WorkspaceVariantCustomField) as never,
    repository(WorkspaceVariantCustomFieldOption) as never,
    repository(ProductVariantCustomFieldValue) as never,
    repository(WorkspaceVariantCustomFieldGroup) as never,
    { requireWorkspaceForOwner: () => Promise.resolve({ id: 1 }) } as never,
    authz as never,
  );

  const create = (key: string, label: string, groupId?: number | null) =>
    service.createForOwner(OWNER, { key, label, type: options, groupId });
  /** Resolves a field the way the product form sends it. */
  const fromProduct = async (
    name: string,
    groupId?: number | null,
    type = VariantCustomFieldApiType.OPTION,
  ) => {
    const [resolved] = await service.resolveVariantAttributesFromPayload(
      OWNER,
      1,
      [{ field: { name, type, groupId }, value: "41" }],
    );
    return rowsOf(WorkspaceVariantCustomField).find(
      (row) => row.id === resolved.fieldId,
    )!;
  };
  return {
    service,
    authz,
    query,
    create,
    fromProduct,
    fields: () => rowsOf(WorkspaceVariantCustomField),
    groups: () => rowsOf(WorkspaceVariantCustomFieldGroup),
  };
}

async function errorCode(promise: Promise<unknown>): Promise<unknown> {
  const error = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(HttpException);
  return ((error as HttpException).getResponse() as { code?: string }).code;
}

describe("VariantCustomFieldsService groups", () => {
  it("lists groups with the number of fields", async () => {
    const { service, create } = setup();
    const shoes = await service.createGroupForOwner(OWNER, " Взуття ");
    const bags = await service.createGroupForOwner(OWNER, "Сумки");
    await create("shoe", "Розмір", shoes.id);

    expect((await service.listGroupsForOwner(OWNER)).items).toEqual([
      { id: shoes.id, name: "Взуття", fieldCount: 1 },
      { id: bags.id, name: "Сумки", fieldCount: 0 },
    ]);
  });

  it("keeps group names unique when creating and renaming", async () => {
    const { service } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    const bags = await service.createGroupForOwner(OWNER, "Сумки");

    expect(await errorCode(service.createGroupForOwner(OWNER, " взуття"))).toBe(
      CODES.GROUP_NAME_TAKEN,
    );
    expect(
      await errorCode(service.renameGroupForOwner(OWNER, bags.id, "ВЗУТТЯ")),
    ).toBe(CODES.GROUP_NAME_TAKEN);
    await expect(
      service.renameGroupForOwner(OWNER, shoes.id, "ВЗУТТЯ"),
    ).resolves.toMatchObject({ name: "ВЗУТТЯ" });
  });

  it("deletes only an empty group; archived fields count", async () => {
    const { service, create, fields, groups } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    const size = await create("shoe", "Розмір", shoes.id);
    fields()[0].archivedAt = new Date();

    expect(await errorCode(service.deleteGroupForOwner(OWNER, shoes.id))).toBe(
      CODES.GROUP_NOT_EMPTY,
    );
    expect(groups()).toHaveLength(1);

    await service.updateForOwner(OWNER, size.id, { groupId: null });
    await service.deleteGroupForOwner(OWNER, shoes.id);
    expect(groups()).toHaveLength(0);
  });

  it("does not reach groups of another workspace", async () => {
    const { service, create, groups } = setup();
    groups().push({ id: 99, workspaceId: 2, name: "Чужа" });

    expect(await errorCode(create("x", "Розмір", 99))).toBe(
      CODES.GROUP_NOT_FOUND,
    );
    await expect(
      service.renameGroupForOwner(OWNER, 99, "Моя"),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.deleteGroupForOwner(OWNER, 99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("requires the same permission as field changes", async () => {
    const { service, authz, groups } = setup();
    authz.requireCharacteristicsManage.mockRejectedValue(
      new ForbiddenException(),
    );
    await expect(
      service.createGroupForOwner(OWNER, "Взуття"),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(groups()).toHaveLength(0);
  });
});

describe("VariantCustomFieldsService field names", () => {
  it("allows one name in two groups and without a group", async () => {
    const { service, create } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    const bags = await service.createGroupForOwner(OWNER, "Сумки");

    const a = await create("a", "Розмір", shoes.id);
    const b = await create("b", "Розмір", bags.id);
    const c = await create("c", "Розмір");

    expect(a.group).toEqual({ id: shoes.id, name: "Взуття" });
    expect(b.group).toEqual({ id: bags.id, name: "Сумки" });
    expect(c.group).toBeNull();
  });

  it("refuses a duplicate in one group and without a group", async () => {
    const { service, create, query } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    await create("a", "Розмір", shoes.id);
    await create("b", "Розмір");

    expect(await errorCode(create("c", " РОЗМІР ", shoes.id))).toBe(
      CODES.FIELD_NAME_TAKEN,
    );
    expect(await errorCode(create("d", "розмір"))).toBe(CODES.FIELD_NAME_TAKEN);
    // Parallel requests are serialized per workspace.
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("pg_advisory_xact_lock"),
      [expect.any(Number), 1],
    );
  });

  it("moves a field to another group and to no group", async () => {
    const { service, create } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    const bags = await service.createGroupForOwner(OWNER, "Сумки");
    const size = await create("a", "Розмір", shoes.id);

    const moved = await service.updateForOwner(OWNER, size.id, {
      groupId: bags.id,
    });
    expect(moved).toMatchObject({ key: "a", group: { name: "Сумки" } });

    const renamed = await service.updateForOwner(OWNER, size.id, {
      label: "Об'єм",
    });
    expect(renamed.group).toEqual({ id: bags.id, name: "Сумки" });

    const free = await service.updateForOwner(OWNER, size.id, {
      groupId: null,
    });
    expect(free.group).toBeNull();
  });

  it("refuses a move or rename that would create a duplicate", async () => {
    const { service, create, fields } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    await create("a", "Розмір", shoes.id);
    const free = await create("b", "Розмір");
    const color = await create("c", "Колір", shoes.id);

    expect(
      await errorCode(
        service.updateForOwner(OWNER, free.id, { groupId: shoes.id }),
      ),
    ).toBe(CODES.FIELD_NAME_TAKEN);
    expect(
      await errorCode(
        service.updateForOwner(OWNER, color.id, { label: "розмір" }),
      ),
    ).toBe(CODES.FIELD_NAME_TAKEN);
    expect(fields().find((f) => f.id === free.id)!.groupId).toBeNull();
  });

  it("still allows other edits of duplicates from before the rule", async () => {
    const { service, create, fields } = setup();
    const first = await create("a", "Розмір");
    await create("b", "Інше");
    fields()[1].label = "Розмір";

    await expect(
      service.updateForOwner(OWNER, first.id, {
        label: "РОЗМІР",
        displayName: "Size",
      }),
    ).resolves.toMatchObject({ label: "РОЗМІР", displayName: "Size" });
  });
});

describe("VariantCustomFieldsService fields from the product form", () => {
  it("creates a separate field and key for each group", async () => {
    const { service, fromProduct, fields } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    const bags = await service.createGroupForOwner(OWNER, "Сумки");

    const free = await fromProduct("Розмір");
    const shoe = await fromProduct("Розмір", shoes.id);
    const bag = await fromProduct("Розмір", bags.id);

    expect([free.key, shoe.key, bag.key]).toEqual([
      "розмір",
      "розмір_2",
      "розмір_3",
    ]);
    expect([free.groupId, shoe.groupId, bag.groupId]).toEqual([
      null,
      shoes.id,
      bags.id,
    ]);
    // The next variant or product reuses them.
    expect((await fromProduct(" розмір", shoes.id)).id).toBe(shoe.id);
    expect((await fromProduct("Розмір")).id).toBe(free.id);
    expect(fields()).toHaveLength(3);
  });

  it("does not reuse a field that only has a matching key", async () => {
    const { service, fromProduct } = setup();
    const old = await fromProduct("Розмір");
    await service.updateForOwner(OWNER, old.id, { label: "Довжина" });

    const created = await fromProduct("Розмір");
    expect(created.id).not.toBe(old.id);
    expect(created.key).toBe("розмір_2");
  });

  it("fits a long name into the key column", async () => {
    const { service, fromProduct } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "Взуття");
    const name = "д".repeat(100);

    expect((await fromProduct(name)).key).toBe("д".repeat(64));
    expect((await fromProduct(name, shoes.id)).key).toBe("д".repeat(62) + "_2");
  });

  it("refuses another type and an unknown group", async () => {
    const { fromProduct } = setup();
    await fromProduct("Розмір");
    await expect(
      fromProduct("Розмір", null, VariantCustomFieldApiType.TEXT),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(await errorCode(fromProduct("Розмір", 404))).toBe(
      CODES.GROUP_NOT_FOUND,
    );
  });
});

describe("VariantCustomFieldsService library", () => {
  it("installs a field into its group, creating the group once", async () => {
    const { service, groups } = setup();
    const size = await service.installSystemLibraryFieldForOwner(OWNER, {
      key: "shoe_size",
      groupKey: "shoes",
    });
    const material = await service.installSystemLibraryFieldForOwner(OWNER, {
      key: "shoe_upper_material",
    });

    expect(size).toMatchObject({
      groupKey: "shoes",
      field: { key: "shoe_size", label: "Розмір", group: { name: "Взуття" } },
    });
    expect(size.field.options?.length).toBeGreaterThan(0);
    expect(material.field).toMatchObject({
      type: text,
      group: size.field.group,
    });
    expect(groups()).toHaveLength(1);
  });

  it("installs shared `color` without a group", async () => {
    const { service, groups } = setup();
    const { field, groupKey } = await service.installSystemLibraryFieldForOwner(
      OWNER,
      { key: "color", groupKey: "shoes" },
    );
    expect(field).toMatchObject({ label: "Колір", group: null });
    const colors = field.options?.map((option) => option.label);
    expect(new Set(colors).size).toBe(24);
    expect(colors).toEqual(
      expect.arrayContaining(["Чорний", "Рожевий", "Жовтий", "Блакитний"]),
    );
    expect(groupKey).toBeNull();
    expect(groups()).toHaveLength(0);
  });

  it("installs whole groups into an existing group and skips what is there", async () => {
    const { service, create } = setup();
    const shoes = await service.createGroupForOwner(OWNER, "взуття");
    const own = await create("my_size", "Розмір", shoes.id);

    const result = await service.installSystemLibraryGroupForOwner(OWNER, {
      groupKey: "shoes",
    });
    expect(result.installed.map((f) => [f.key, f.group?.id])).toEqual([
      ["color", undefined],
      ["shoe_upper_material", shoes.id],
    ]);
    expect(result.skipped).toEqual([
      { key: "shoe_size", workspaceFieldId: own.id, reason: "name_taken" },
    ]);

    const bags = await service.installSystemLibraryGroupForOwner(OWNER, {
      groupKey: "bags",
    });
    expect(bags.installed.map((f) => [f.key, f.label])).toEqual([
      ["bag_size", "Розмір"],
      ["bag_material", "Матеріал"],
    ]);
    expect(bags.skipped).toMatchObject([
      { key: "color", reason: "already_installed" },
    ]);
  });
});

describe("VariantCustomFieldsService colors", () => {
  const hexes = (field: {
    options?: { label: string; hex: string | null }[];
  }) => Object.fromEntries((field.options ?? []).map((o) => [o.label, o.hex]));

  it("installs `color` with 24 options and their colors", async () => {
    const { service } = setup();
    const { field } = await service.installSystemLibraryFieldForOwner(OWNER, {
      key: "color",
    });
    const colors = hexes(field);
    expect(Object.keys(colors)).toHaveLength(24);
    expect(colors).toMatchObject({
      Чорний: "#000000",
      Рожевий: "#F48FB1",
      "М'ятний": "#A5DCC7",
    });
    expect(Object.keys(colors).filter((name) => !colors[name])).toEqual([
      "Різнокольоровий",
    ]);
  });

  it("returns jewelry colors without changing that list", async () => {
    const { service } = setup();
    const { field } = await service.installSystemLibraryFieldForOwner(OWNER, {
      key: "jewelry_color",
    });
    expect(hexes(field)).toEqual({
      Золотий: "#D4AF37",
      Сріблястий: "#C0C0C0",
      Чорний: "#000000",
      Білий: "#FFFFFF",
      "Рожеве золото": "#B76E79",
    });
  });

  it("finds colors by name in an own «Колір» field, on every option response", async () => {
    const { service, create } = setup();
    const field = await create("my_color", " колір ");
    const red = await service.addOptionForOwner(OWNER, field.id, " чЕРВОНИЙ ");
    const own = await service.addOptionForOwner(OWNER, field.id, "Лосось");
    expect(red.hex).toBe("#D92027");
    expect(own.hex).toBeNull();
    // Adding a name that exists returns the existing option.
    expect(
      await service.addOptionForOwner(OWNER, field.id, "Червоний"),
    ).toEqual(red);

    const archived = await service.archiveOptionForOwner(
      OWNER,
      field.id,
      red.id,
    );
    expect(archived.hex).toBe("#D92027");
    expect(archived.archivedAt).not.toBeNull();
    expect(
      await service.unarchiveOptionForOwner(OWNER, field.id, red.id),
    ).toEqual(red);
    expect(
      await service.updateOptionForOwner(OWNER, field.id, own.id, "Синій"),
    ).toMatchObject({ id: own.id, hex: "#1E5BC6" });

    const { items } = await service.listForOwner(OWNER);
    expect(hexes(items[0])).toEqual({ чЕРВОНИЙ: "#D92027", Синій: "#1E5BC6" });
  });

  it("never returns a color for other fields", async () => {
    const { service, create } = setup();
    const field = await create("material", "Матеріал");
    const option = await service.addOptionForOwner(OWNER, field.id, "Чорний");
    expect(option.hex).toBeNull();
    const { items } = await service.listForOwner(OWNER);
    expect(hexes(items[0])).toEqual({ Чорний: null });
  });

  it("keeps library options as names and adds the colors beside them", async () => {
    const { service } = setup();
    const { featured, groups } = await service.listSystemLibraryForOwner(OWNER);
    const [color] = featured;
    expect(color.options).toHaveLength(24);
    expect(color.optionDetails.map((o) => o.label)).toEqual(color.options);
    expect(color.optionDetails[1]).toEqual({ label: "Білий", hex: "#FFFFFF" });

    const others = groups
      .flatMap((g) => g.fields)
      .filter((f) => !["color", "jewelry_color"].includes(f.key));
    expect(others.flatMap((f) => f.optionDetails).some((o) => o.hex)).toBe(
      false,
    );
  });
});
