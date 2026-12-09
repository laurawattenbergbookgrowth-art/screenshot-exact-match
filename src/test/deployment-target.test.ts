import { describe, expect, it } from "vitest";
import { deploymentTarget } from "@/lib/deployment-target";

describe("hosting output", () => {
  it("builds Vercel server functions when running on Vercel", () => {
    expect(deploymentTarget({ VERCEL: "1" })).toEqual({ preset: "vercel" });
  });
  it("preserves Lovable's managed deployment target", () => {
    expect(deploymentTarget({})).toEqual({});
  });
});