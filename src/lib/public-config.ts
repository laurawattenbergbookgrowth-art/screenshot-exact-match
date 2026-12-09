type Environment = Record<string, string | undefined>;

export function publicDatabaseConfig(runtime: Environment, build: Environment) {
  const url = runtime["SUPABASE_URL"] || build["VITE_SUPABASE_URL"];
  let key = runtime["SUPABASE_PUBLISHABLE_KEY"] || build["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!key && runtime["SUPABASE_PUBLISHABLE_KEYS"]) {
    try {
      const values: unknown = JSON.parse(runtime["SUPABASE_PUBLISHABLE_KEYS"]);
      if (values && typeof values === "object" && !Array.isArray(values)) {
        key = Object.values(values).find((value): value is string => typeof value === "string" && value.startsWith("sb_publishable_"));
      }
    } catch { /* Continue to the legacy public-key fallback. */ }
  }
  key ||= runtime["SUPABASE_ANON_KEY"] || build["VITE_SUPABASE_ANON_KEY"];
  if (!url || !key) throw new Error("Public website data connection is not configured.");
  return { url, key };
}