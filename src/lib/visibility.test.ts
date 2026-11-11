import { describe, expect, it } from "vitest";
import { isPubliclyVisible, RESULT_LABELS } from "./visibility";

describe("featured record visibility", () => {
  it("shows a verified, published record", () => {
    expect(isPubliclyVisible({ verification_status: "verified", is_published: true })).toBe(true);
  });
  it("hides a verified record that is not published", () => {
    expect(isPubliclyVisible({ verification_status: "verified", is_published: false })).toBe(false);
  });
  it("hides records awaiting verification even if published", () => {
    expect(isPubliclyVisible({ verification_status: "awaiting_verification", is_published: true })).toBe(false);
  });
  it("hides records that need correction", () => {
    expect(isPubliclyVisible({ verification_status: "needs_correction", is_published: true })).toBe(false);
  });
});

describe("assessment statuses", () => {
  it("uses exactly the four agreed status labels", () => {
    expect(Object.values(RESULT_LABELS)).toEqual(["Meets Requirement", "Needs Improvement", "Missing", "Not Yet Reviewed"]);
  });
});
