import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHero, Section, CtaBand, Notice } from "@/components/site/blocks";
import { ArticleBrowser } from "@/components/site/ArticleBrowser";
import { articlesQuery, categoriesQuery } from "@/lib/queries";
import { categoryImage } from "@/lib/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/resources/$category/")({
  loader: async ({ context, params }) => {
    const cats = await context.queryClient.ensureQueryData(categoriesQuery);
    const cat = cats.find((c) => c.slug === params.category);
    if (!cat) throw notFound();
    await context.queryClient.ensureQueryData(articlesQuery(params.category));
    return { name: cat.name, description: cat.description ?? "" };
  },
  head: ({ loaderData }) =>
    loaderData ? seo(`${loaderData.name} — Resource Centre`, loaderData.description) : { meta: [{ title: "Resource Centre | Bravonic Coreteam" }, { name: "robots", content: "noindex" }] },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { data: cats } = useSuspenseQuery(categoriesQuery);
  const { data: articles } = useSuspenseQuery(articlesQuery(category));
  const cat = cats.find((c) => c.slug === category)!;
  return (
    <>
      <PageHero eyebrow="Resource Centre" title={cat.name} description={cat.description} image={categoryImage(cat.slug, cat.image_url)} compact />
      <Section>
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
          <Link to="/resources" className="hover:text-navy">Resource Centre</Link> <span className="mx-2">/</span> <span className="text-navy">{cat.name}</span>
        </nav>
        {articles.some((a) => a.is_demo) && <Notice className="mb-8">Some articles in this category are demonstration content and will be replaced as new articles are published.</Notice>}
        <ArticleBrowser articles={articles} showCategoryFilter={false} />
      </Section>
      <CtaBand />
    </>
  );
}
