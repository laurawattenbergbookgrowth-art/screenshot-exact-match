export function signupRedirect(origin: string) {
  return new URL("/auth", origin).href;
}