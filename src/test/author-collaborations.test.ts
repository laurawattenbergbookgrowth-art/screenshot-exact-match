import { describe, expect, it } from "vitest";
import { collaborationSelection } from "@/lib/author-collaborations";

describe("approved collaboration portfolio", () => {
  it("shows all 20 approved names when expanded", () => {
    const selection = collaborationSelection("all", true);
    expect(selection.authors).toHaveLength(20);
    expect(selection.authors.map((author) => author.name)).toContain("Michael Lewis");
    expect(new Set(selection.authors.map((author) => author.name)).size).toBe(20);
  });
  it.each([["debuts", 4], ["fantasy", 6], ["fiction", 8], ["nonfiction", 2]])("filters %s to its supplied authors", (category, count) => {
    const selection = collaborationSelection(String(category), true);
    expect(selection.authors).toHaveLength(Number(count));
    expect(selection.authors.every((author) => author.category === category)).toBe(true);
  });
  it("starts with eight cards and treats an unknown category as all authors", () => {
    expect(collaborationSelection().authors).toHaveLength(8);
    expect(collaborationSelection("unknown").total).toBe(20);
  });
});