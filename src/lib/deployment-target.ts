export function deploymentTarget(env: Record<string, string | undefined>) {
  return env["VERCEL"] === "1" ? { preset: "vercel" } : {};
}