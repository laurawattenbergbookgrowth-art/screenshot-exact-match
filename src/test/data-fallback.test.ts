import { describe, expect, it, vi } from "vitest";

import { withDataFallback } from "@/lib/data-fallback";

describe("Page content loading", () => {
  it("uses an empty state instead of throwing when content is unavailable", async () => {
    const failure = new Error("Content service unavailable");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      const rows = await withDataFallback(async (): Promise<string[]> => {
        throw failure;
      }, []);

      expect(rows).toEqual([]);
      expect(log).toHaveBeenCalledWith(failure);
    } finally {
      log.mockRestore();
    }
  });
});
