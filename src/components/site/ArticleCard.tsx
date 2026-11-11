import { Link } from "@tanstack/react-router";
import { categoryImage, formatDate, RESOURCE_CATEGORIES } from "@/lib/site";

export type ArticleSummary = {
  id: string; slug: string; category_slug: string; title: string; excerpt: string | null; byline: string;
  cover_url: string | null; is_demo: boolean; published_at: string | null;
};

export function DemoBadge() {
  return <span className="inline-block border border-warning/40 bg-warning-soft px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-warning">Demonstration content</span>;
}

export function ArticleCard({ a }: { a: ArticleSummary }) {
  const cat = RESOURCE_CATEGORIES.find((c) => c.slug === a.category_slug);
  return (
    <Link to="/resources/$category/$slug" params={{ category: a.category_slug, slug: a.slug }} className="card-lift img-zoom group flex h-full flex-col border border-border bg-card">
      <div className="overflow-hidden">
        <img src={categoryImage(a.category_slug, a.cover_url)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow">{cat?.name ?? a.category_slug}</span>
          {a.is_demo && <DemoBadge />}
        </div>
        <h3 className="mt-3 text-2xl text-navy group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{a.title}</h3>
        {a.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>}
        <p className="mt-auto pt-5 text-xs text-muted-foreground">{a.byline} · {formatDate(a.published_at)}</p>
      </div>
    </Link>
  );
}
