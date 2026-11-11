import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { RESOURCE_CATEGORIES } from "@/lib/site";
import { ArticleCard, type ArticleSummary } from "./ArticleCard";
import { EmptyState } from "./blocks";
import { cn } from "@/lib/utils";

export function ArticleBrowser({ articles, showCategoryFilter = true }: { articles: ArticleSummary[]; showCategoryFilter?: boolean }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return articles.filter((a) => (cat === "all" || a.category_slug === cat) && (!term || `${a.title} ${a.excerpt ?? ""}`.toLowerCase().includes(term)));
  }, [articles, q, cat]);
  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles…" aria-label="Search articles" className="h-11 bg-card pl-9" />
        </div>
        <p className="text-sm text-muted-foreground">{filtered.length} article{filtered.length === 1 ? "" : "s"}</p>
      </div>
      {showCategoryFilter && (
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {[{ slug: "all", name: "All" }, ...RESOURCE_CATEGORIES].map((c) => (
            <button key={c.slug} onClick={() => setCat(c.slug)} aria-pressed={cat === c.slug} className={cn("cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors", cat === c.slug ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card text-foreground hover:border-gold")}>
              {c.name}
            </button>
          ))}
        </div>
      )}
      <div className="mt-10">
        {filtered.length === 0 ? (
          <EmptyState title="No articles found">Try a different search term or category.</EmptyState>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        )}
      </div>
    </div>
  );
}
