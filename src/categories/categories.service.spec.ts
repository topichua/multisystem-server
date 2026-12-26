import { BadRequestException, NotFoundException } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";
import type { Repository } from "typeorm";
import { Product, ProductCategory } from "../database/entities";
import type { ProductAuthorizationService } from "../workspace-access/product-authorization.service";
import type { WorkspaceAccessContextService } from "../workspace-access/workspace-access-context.service";
import { CategoriesService } from "./categories.service";
import { DeleteCategoryRequestDto } from "./dto/delete-category-request.dto";

type CategoryRow = {
  id: number;
  workspaceId: number;
  parentId: number | null;
  deletedAt: Date | null;
};
type ProductRow = {
  id: number;
  workspaceId: number;
  categoryId: number | null;
};
type State = { categories: CategoryRow[]; products: ProductRow[] };

const OWNER = 5;
const WORKSPACE = 1;

/** Branch 1 > 2 > 3 is deleted; 4 is a valid target, 5 is deleted, 6 is foreign. */
function setup(options: { failCategoryUpdate?: boolean } = {}) {
  const category = (
    id: number,
    parentId: number | null = null,
    extra: Partial<CategoryRow> = {},
  ): CategoryRow => ({
    id,
    workspaceId: WORKSPACE,
    parentId,
    deletedAt: null,
    ...extra,
  });
  const product = (
    id: number,
    categoryId: number | null,
    workspaceId = WORKSPACE,
  ): ProductRow => ({ id, workspaceId, categoryId });

  let state: State = {
    categories: [
      category(1),
      category(2, 1),
      category(3, 2),
      category(4),
      category(5, null, { deletedAt: new Date(0) }),
      category(6, null, { workspaceId: 2 }),
    ],
    products: [
      product(11, 1),
      product(12, 2),
      product(13, 3),
      product(14, 4),
      product(15, null),
      product(16, 6, 2),
    ],
  };

  const update = (draft: State, entity: unknown) => {
    let values: Record<string, unknown> = {};
    const params: { workspaceId?: number; deleteIds?: number[] } = {};
    const builder = {
      set: (next: Record<string, unknown>) => {
        values = next;
        return builder;
      },
      where: (_sql: string, next: object) => {
        Object.assign(params, next);
        return builder;
      },
      andWhere: (_sql: string, next: object = {}) => {
        Object.assign(params, next);
        return builder;
      },
      execute: () => {
        if (entity === ProductCategory && options.failCategoryUpdate) {
          return Promise.reject(new Error("update failed"));
        }
        const inBranch = (id: number | null) =>
          id !== null && (params.deleteIds ?? []).includes(id);
        if (entity === Product) {
          draft.products
            .filter((row) => row.workspaceId === params.workspaceId)
            .filter((row) => inBranch(row.categoryId))
            .forEach((row) => Object.assign(row, values));
        } else {
          draft.categories
            .filter((row) => row.workspaceId === params.workspaceId)
            .filter((row) => inBranch(row.id) && row.deletedAt === null)
            .forEach((row) => Object.assign(row, values));
        }
        return Promise.resolve();
      },
    };
    return builder;
  };

  // Changes reach `state` only when the callback succeeds, like a commit.
  const transaction = async (run: (em: unknown) => Promise<void>) => {
    const draft = structuredClone(state);
    await run({
      find: (_entity: unknown, query: { where: { workspaceId: number } }) =>
        Promise.resolve(
          draft.categories.filter(
            (row) =>
              row.workspaceId === query.where.workspaceId &&
              row.deletedAt === null,
          ),
        ),
      createQueryBuilder: () => ({
        update: (entity: unknown) => update(draft, entity),
      }),
    });
    state = draft;
  };

  const service = new CategoriesService(
    { manager: { transaction } } as unknown as Repository<ProductCategory>,
    {} as Repository<Product>,
    {
      resolveWorkspaceIdForOwner: () => Promise.resolve(WORKSPACE),
    } as unknown as WorkspaceAccessContextService,
    {
      requireCategoryManage: () => Promise.resolve(),
    } as unknown as ProductAuthorizationService,
  );

  return {
    service,
    snapshot: () => structuredClone(state),
    productCategories: () =>
      Object.fromEntries(state.products.map((p) => [p.id, p.categoryId])),
    activeCategoryIds: () =>
      state.categories.filter((c) => c.deletedAt === null).map((c) => c.id),
  };
}

describe("CategoriesService.removeForOwner", () => {
  it("moves products of the whole branch to the chosen category", async () => {
    const { service, productCategories, activeCategoryIds } = setup();

    await service.removeForOwner(OWNER, 1, 4);

    expect(productCategories()).toEqual({
      11: 4,
      12: 4,
      13: 4,
      14: 4,
      15: null,
      16: 6,
    });
    expect(activeCategoryIds()).toEqual([4, 6]);
  });

  it("can move products of a subcategory to its parent", async () => {
    const { service, productCategories, activeCategoryIds } = setup();

    await service.removeForOwner(OWNER, 2, 1);

    expect(productCategories()).toMatchObject({ 11: 1, 12: 1, 13: 1 });
    expect(activeCategoryIds()).toEqual([1, 4, 6]);
  });

  it.each([[null], [undefined]])(
    "leaves products uncategorized when the target is %s",
    async (target) => {
      const { service, productCategories } = setup();

      await service.removeForOwner(OWNER, 1, target);

      expect(productCategories()).toMatchObject({
        11: null,
        12: null,
        13: null,
        14: 4,
      });
    },
  );

  it.each([
    ["does not exist", 99],
    ["is deleted", 5],
    ["is in another workspace", 6],
    ["is the deleted category itself", 1],
    ["is inside the deleted branch", 3],
  ])("changes nothing when the target %s", async (_case, target) => {
    const { service, snapshot } = setup();
    const before = snapshot();

    await expect(
      service.removeForOwner(OWNER, 1, target),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(snapshot()).toEqual(before);
  });

  it("keeps products in place when deleting the category fails", async () => {
    const { service, snapshot } = setup({ failCategoryUpdate: true });
    const before = snapshot();

    await expect(service.removeForOwner(OWNER, 1, 4)).rejects.toThrow(
      "update failed",
    );
    expect(snapshot()).toEqual(before);
  });

  it("rejects a category that is missing or in another workspace", async () => {
    const { service } = setup();

    await expect(service.removeForOwner(OWNER, 99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.removeForOwner(OWNER, 6)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe("DeleteCategoryRequestDto", () => {
  const errorCount = (body: object) =>
    validateSync(plainToInstance(DeleteCategoryRequestDto, body)).length;

  it("accepts an id, null or an empty body", () => {
    expect(errorCount({ categoryId: 4 })).toBe(0);
    expect(errorCount({ categoryId: null })).toBe(0);
    expect(errorCount({})).toBe(0);
  });

  it("rejects anything else, including the synthetic category", () => {
    expect(errorCount({ categoryId: -1 })).toBe(1);
    expect(errorCount({ categoryId: 1.5 })).toBe(1);
    expect(errorCount({ categoryId: "abc" })).toBe(1);
  });
});
