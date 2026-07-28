import { describe, expect, it } from "vitest";
import reducer, { resetFilters, setPage, setSearch, setStatusFilter } from "./complaintsFilterSlice";

describe("complaintsFilterSlice", () => {
  const baseState = { search: "", status: "all" as const, severity: "all" as const, page: 3, pageSize: 20 };

  it("setting search resets page to 1", () => {
    const state = reducer(baseState, setSearch("contamination"));
    expect(state.search).toBe("contamination");
    expect(state.page).toBe(1);
  });

  it("setting status filter resets page to 1", () => {
    const state = reducer(baseState, setStatusFilter("closed"));
    expect(state.status).toBe("closed");
    expect(state.page).toBe(1);
  });

  it("setPage updates page without touching filters", () => {
    const state = reducer(baseState, setPage(5));
    expect(state.page).toBe(5);
    expect(state.search).toBe(baseState.search);
  });

  it("resetFilters restores defaults", () => {
    const dirty = { search: "x", status: "closed" as const, severity: "critical" as const, page: 9, pageSize: 20 };
    const state = reducer(dirty, resetFilters());
    expect(state).toEqual({ search: "", status: "all", severity: "all", page: 1, pageSize: 20 });
  });
});
