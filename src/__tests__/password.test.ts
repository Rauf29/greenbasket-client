import { describe, expect, it } from "vitest";
import { checkPasswordStrength } from "../lib/password";

describe("checkPasswordStrength", () => {
  it("accepts passwords with uppercase, lowercase, and >= 6 chars", () => {
    const res = checkPasswordStrength("Green1");
    expect(res.isValid).toBe(true);
    expect(res.errors).toEqual([]);
  });

  it("reports missing rules accurately", () => {
    const res = checkPasswordStrength("abc");
    expect(res.isValid).toBe(false);
    expect(res.hasMinLength).toBe(false);
    expect(res.hasUppercase).toBe(false);
    expect(res.hasLowercase).toBe(true);
  });
});
