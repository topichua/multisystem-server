import { planFieldGroupMoves } from "./1744200000196-VariantCustomFieldGroups";

const field = (id: number, label: string, workspaceId = 1) => ({
  id,
  workspaceId,
  label,
});

describe("planFieldGroupMoves", () => {
  it("moves `Взуття:Розмір` into the group and shortens the name", () => {
    expect(planFieldGroupMoves([field(1, "Взуття:Розмір")])).toEqual([
      { fieldId: 1, workspaceId: 1, groupName: "Взуття", label: "Розмір" },
    ]);
  });

  it("ignores case and spaces around the prefix", () => {
    expect(planFieldGroupMoves([field(1, " взуття : Розмір ")])).toEqual([
      { fieldId: 1, workspaceId: 1, groupName: "Взуття", label: "Розмір" },
    ]);
  });

  it("leaves other names unchanged", () => {
    const rows = [
      field(1, "Розмір"),
      field(2, "Куртки:Розмір"),
      field(3, "Взуття:"),
      field(4, "Взуття"),
      field(5, "Співвідношення 1:2"),
    ];
    expect(planFieldGroupMoves(rows)).toEqual([]);
  });

  it("keeps the rest of a name with several colons", () => {
    expect(planFieldGroupMoves([field(1, "Сумки:Розмір: см")])).toMatchObject([
      { groupName: "Сумки", label: "Розмір: см" },
    ]);
  });

  it("moves only the first of two fields that would get the same name", () => {
    const rows = [
      field(7, "взуття:розмір"),
      field(3, "Взуття:Розмір"),
      field(8, "Взуття:Розмір", 2),
    ];
    expect(planFieldGroupMoves(rows).map((m) => m.fieldId)).toEqual([3, 8]);
  });
});
