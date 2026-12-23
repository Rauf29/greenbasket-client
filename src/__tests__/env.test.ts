import { describe, expect, it } from "vitest";
import { parsePublicEnv } from "../lib/env";

describe("parsePublicEnv", () => {
  it("uses safe localhost defaults when env vars are omitted", () => {
    const env = parsePublicEnv({});
    expect(env.NEXT_PUBLIC_API_URL).toBe("http://localhost:5000");
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
  });

  it("rejects invalid URL values", () => {
    expect(() =>
      parsePublicEnv({
        NEXT_PUBLIC_API_URL: "not-a-url",
      }),
    ).toThrow(/NEXT_PUBLIC_API_URL/);
  });
});
