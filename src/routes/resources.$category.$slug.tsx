import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { CtaBand, Notice, Section } from "@/components/site/blocks";
import { ArticleCard, DemoBadge } from "@/components/site/ArticleCard";
import { articleQuery } from "@/lib/queries";
import { categoryImage, formatDate, RESOURCE_CATEGORIES } from "@/lib/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/resources/$category/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(articleQuery(params.slug));
    if (!data || data.article.category_slug !== params.category) throw notFound();
    return { title: data.article.title, excerpt: data.article.excerpt ?? "" };
  },
  head: ({ loaderData }) =>
    loaderData ? seo(loaderData.title, loaderData.excerpt) : { meta: [{ title: "Article unavailable | Bravonic Coreteam" }, { name: "robots", content: "noindex" }] },
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(articleQuery(slug));
  const { article, related } = data!;
  const cat = RESOURCE_CATEGORIES.find((c) => c.slug === article.category_slug);
  return (
    <>
      <article>
        <header className="bg-secondary">
          <div className="container-editorial max-w-4xl py-16 md:py-20">
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
              <Link to="/resources" className="hover:text-navy">Resource Centre</Link>
              <span className="mx-2">/</span>
              <Link to="/resources/$category" params={{ category: article.category_slug }} className="hover:text-navy">{cat?.name}</Link>
            </nav>
            <div className="mt-6 flex flex-wrap items-center gap-3"><span className="eyebrow">{cat?.name}</span>{article.is_demo && <DemoBadge />}</div>
            <h1 className="mt-4 text-4xl text-navy md:text-6xl">{article.title}</h1>
            {article.excerpt && <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{article.excerpt}</p>}
            <p className="mt-6 text-sm text-muted-foreground">By {article.byline} · {formatDate(article.published_at)}</p>
          </div>
        </header>
        <div className="container-editorial max-w-4xl">
          <img src={categoryImage(article.category_slug, article.cover_url)} alt="" className="-mt-0 aspect-[21/9] w-full object-cover" />
        </div>
        <div className="container-editorial max-w-3xl py-14">
          {article.is_demo && (
            <Notice className="mb-8">This is demonstration content provided while Bravonic Coreteam prepares its published articles. It offers general information only and is not professional, legal or financial advice.</Notice>
          )}
          <div className="prose-editorial"><ReactMarkdown>{article.body}</ReactMarkdown></div>
        </div>
      </article>
      {related.length > 0 && (
        <Section tone="cream">
          <h2 className="text-3xl text-navy md:text-4xl">Related articles</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">{related.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        </Section>
      )}
      <CtaBand />
    </>
  );
}
