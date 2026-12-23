import { describe, expect, it } from "vitest";
import { getDashboardPathByRole } from "../lib/auth-client";

describe("getDashboardPathByRole", () => {
  it("maps each role to its dashboard route", () => {
    expect(getDashboardPathByRole("admin")).toBe("/dashboard/admin");
    expect(getDashboardPathByRole("store_manager")).toBe("/dashboard/manager");
    expect(getDashboardPathByRole("customer")).toBe("/dashboard/customer");
    expect(getDashboardPathByRole(undefined)).toBe("/dashboard/customer");
  });
});
