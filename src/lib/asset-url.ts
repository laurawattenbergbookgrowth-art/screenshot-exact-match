const ASSET_ORIGIN = "https://pixel-perfect-replay-48901.lovable.app";

export function assetUrl(url: string): string {
  return url.startsWith("/__l5e/assets-v1/") ? `${ASSET_ORIGIN}${url}` : url;
}

export function publicAssetUrls<T>(value: T): T {
  if (typeof value === "string") return assetUrl(value) as T;
  if (Array.isArray(value)) return value.map(publicAssetUrls) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, publicAssetUrls(item)])) as T;
  }
  return value;
}