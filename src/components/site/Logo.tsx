import { Link } from "@tanstack/react-router";
import logo from "@/assets/bravonic-coreteam-logo.png.asset.json";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/asset-url";

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("inline-flex items-center", className)} aria-label="Bravonic Coreteam | home">
      <img src={assetUrl(logo.url)} alt="Bravonic Coreteam" width={260} height={173} className="h-full w-auto" />
    </Link>
  );
}
