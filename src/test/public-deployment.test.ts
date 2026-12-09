import { describe, expect, it } from "vitest";
import { publicDatabaseConfig } from "@/lib/public-config";
import { assetUrl, publicAssetUrls } from "@/lib/asset-url";

describe("external deployment compatibility", () => {
  it("uses the build-time public connection when runtime configuration is absent", () => {
    expect(publicDatabaseConfig({}, { VITE_SUPABASE_URL: "https://public.example.org", VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test" })).toEqual({ url: "https://public.example.org", key: "sb_publishable_test" });
  });
  it("supports runtime public-key dictionaries without privileged keys", () => {
    expect(publicDatabaseConfig({ SUPABASE_URL: "https://runtime.example.org", SUPABASE_PUBLISHABLE_KEYS: '{"default":"sb_publishable_runtime"}' }, {}).key).toBe("sb_publishable_runtime");
    expect(() => publicDatabaseConfig({ SUPABASE_URL: "https://runtime.example.org", SUPABASE_SERVICE_ROLE_KEY: "private" }, {})).toThrow();
  });
  it("serves uploaded logos and nested book covers from the published asset host", () => {
    expect(assetUrl("/__l5e/assets-v1/logo/logo.png")).toBe("https://pixel-perfect-replay-48901.lovable.app/__l5e/assets-v1/logo/logo.png");
    expect(publicAssetUrls({ books: [{ cover_url: "/__l5e/assets-v1/book/cover.jpg" }], title: "Book" })).toEqual({ books: [{ cover_url: "https://pixel-perfect-replay-48901.lovable.app/__l5e/assets-v1/book/cover.jpg" }], title: "Book" });
  });
});