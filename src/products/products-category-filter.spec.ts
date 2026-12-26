import { BadRequestException } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";
import { FindOperator, type Repository } from "typeorm";
import type {
  Product,
  ProductCategory,
  ProductVariant,
} from "../database/entities";
import type { ProductAuthorizationService } from "../workspace-access/product-authorization.service";
import type { WorkspaceAccessContextService } from "../workspace-access/workspace-access-context.service";
import { ProductExportFiltersDto } from "./dto/create-product-export.dto";
import { ListProductsQueryDto } from "./dto/list-products-query.dto";
import { filtersAndSortToListQuery } from "./dto/product-export-query.mapper";
import { ProductsService } from "./products.service";

const WORKSPACE = 1;
/** Categories of the workspace that are not deleted. */
const VALID_IDS = [3, 4];

type Condition = { sql: string; params?: Record<string, unknown> };

function queryBuilder() {
  const conditions: Condition[] = [];
  const qb: Record<string, jest.Mock> = {};
  for (const method of [
    "innerJoin",
    "innerJoinAndSelect",
    "leftJoinAndSelect",
    "where",
    "orderBy",
    "addOrderBy",
    "addSelect",
    "skip",
    "take",
  ]) {
    qb[method] = jest.fn(() => qb);
  }
  qb.andWhere = jest.fn((sql: string, params?: Record<string, unknown>) => {
    conditions.push({ sql, params });
    return qb;
  });
  qb.getCount = jest.fn(() => Promise.resolve(0));
  qb.getMany = jest.fn(() => Promise.resolve([]));
  return {
    qb,
    categoryConditions: () =>
      conditions.filter(({ sql }) => sql.includes("categoryId")),
  };
}

function setup() {
  const products = queryBuilder();
  const variants: ReturnType<typeof queryBuilder>[] = [];
  const count = jest.fn(
    ({ where }: { where: { id: FindOperator<number>; workspaceId: number } }) =>
      Promise.resolve(
        (where.id.value as unknown as number[]).filter(
          (id) => where.workspaceId === WORKSPACE && VALID_IDS.includes(id),
        ).length,
      ),
  );
  const service = new ProductsService(
    { createQueryBuilder: () => products.qb } as unknown as Repository<Product>,
    {
      createQueryBuilder: () => {
        const builder = queryBuilder();
        variants.push(builder);
        return builder.qb;
      },
    } as unknown as Repository<ProductVariant>,
    {} as never,
    { count } as unknown as Repository<ProductCategory>,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
    { listDefinitionsForWorkspace: () => Promise.resolve([]) } as never,
    {} as never,
    {
      requireWorkspaceForOwner: () => Promise.resolve({ id: WORKSPACE }),
    } as unknown as WorkspaceAccessContextService,
    {
      requireRead: () => Promise.resolve(),
    } as unknown as ProductAuthorizationService,
    { getStockMapForVariantIds: () => Promise.resolve(new Map()) } as never,
  );
  return { service, products, variants, count };
}

const CASES: { name: string; categoryIds: string; expected: Condition }[] = [
  {
    name: "only products without a category",
    categoryIds: "-1",
    expected: { sql: "p.categoryId IS NULL", params: undefined },
  },
  {
    name: "products without a category or in the chosen ones",
    categoryIds: "-1,3,4",
    expected: {
      sql: "(p.categoryId IS NULL OR p.categoryId IN (:...catIds))",
      params: { catIds: [3, 4] },
    },
  },
  {
    name: "only the chosen categories",
    categoryIds: "3,4",
    expected: {
      sql: "p.categoryId IN (:...catIds)",
      params: { catIds: [3, 4] },
    },
  },
];

describe("ProductsService category filter", () => {
  it.each(CASES)(
    "product list selects $name",
    async ({ categoryIds, expected }) => {
      const { service, products } = setup();
      await service.buildProductListQuery(WORKSPACE, { categoryIds });
      expect(products.categoryConditions()).toEqual([expected]);
    },
  );

  it.each(CASES)(
    "variants list and its total select $name",
    async ({ categoryIds, expected }) => {
      const { service, variants } = setup();
      await service.listVariantsForOwner(5, { categoryIds });
      expect(variants).toHaveLength(2);
      for (const variant of variants) {
        expect(variant.categoryConditions()).toEqual([expected]);
      }
    },
  );

  it.each(CASES)("export selects $name", async ({ categoryIds, expected }) => {
    const { service, products } = setup();
    const query = filtersAndSortToListQuery({
      categoryIds: categoryIds.split(",").map(Number),
    });
    await service.buildProductListQuery(WORKSPACE, query);
    expect(products.categoryConditions()).toEqual([expected]);
  });

  it("does not look up -1 as a real category", async () => {
    const { service, count } = setup();
    await service.buildProductListQuery(WORKSPACE, { categoryIds: "-1" });
    expect(count).not.toHaveBeenCalled();
  });

  it.each(["99", "-1,99"])(
    "rejects unknown, deleted and foreign categories: %s",
    async (categoryIds) => {
      const { service } = setup();
      await expect(
        service.buildProductListQuery(WORKSPACE, { categoryIds }),
      ).rejects.toThrow(BadRequestException);
    },
  );
});

describe("categoryIds validation", () => {
  const listErrors = (categoryIds: unknown) =>
    validateSync(plainToInstance(ListProductsQueryDto, { categoryIds })).length;
  const exportErrors = (categoryIds: unknown) =>
    validateSync(plainToInstance(ProductExportFiltersDto, { categoryIds }))
      .length;

  it.each(["-1", "1", "-1,2,3", "2,-1", ["-1", "2"]])(
    "list accepts %j",
    (value) => expect(listErrors(value)).toBe(0),
  );

  it.each(["-2", "-1,-2", "-10", "--1", "-", "1.5", "abc"])(
    "list rejects %j",
    (value) => expect(listErrors(value)).toBe(1),
  );

  it.each([[[-1]], [[1]], [[-1, 2, 3]]])("export accepts %j", (value) =>
    expect(exportErrors(value)).toBe(0),
  );

  it.each([[[-2]], [[0]], [[-1, 0]], [[1.5]], [["-1"]], [-1]])(
    "export rejects %j",
    (value) => expect(exportErrors(value)).toBe(1),
  );
});
