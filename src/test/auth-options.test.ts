import { describe, expect, it } from "vitest";
import { signupRedirect } from "@/lib/auth-options";

describe("author signup confirmation", () => {
  it("returns to the public auth page, not the protected portal", () => {
    expect(signupRedirect("https://bravoniccoreteam.site")).toBe("https://bravoniccoreteam.site/auth");
  });
});