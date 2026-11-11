import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bookshopImg from "@/assets/bookshop-interior.jpg";
import { PageHero, Section, SectionHeading, Notice, CtaBand } from "@/components/site/blocks";
import { ArticleBrowser } from "@/components/site/ArticleBrowser";
import { articlesQuery, categoriesQuery } from "@/lib/queries";
import { categoryImage } from "@/lib/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/resources/")({
  head: () => seo("Resource Centre for Authors", "Guides on Amazon KDP, book marketing, self-publishing, literary agents, traditional publishing, formatting, author branding and industry insights."),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(articlesQuery()), context.queryClient.ensureQueryData(categoriesQuery)]),
  component: ResourcesPage,
});

function ResourcesPage() {
  const { data: articles } = useSuspenseQuery(articlesQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const hasDemo = articles.some((a) => a.is_demo);
  return (
    <>
      <PageHero eyebrow="Resource Centre" title="Guides for Every Stage of Publishing" description="Practical, plain-language articles to help you prepare, publish and present your work with confidence." image={bookshopImg} compact />
      <Section>
        <SectionHeading eyebrow="Browse by topic" title="Eight Resource Categories" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.slug} to="/resources/$category" params={{ category: c.slug }} className="card-lift img-zoom group relative block overflow-hidden bg-navy-deep">
              <img src={categoryImage(c.slug, c.image_url)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover opacity-70" />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-navy-deep/90 to-transparent p-5">
                <h3 className="text-2xl text-navy-foreground">{c.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-navy-foreground/75">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </Section>
      <Section tone="cream">
        <SectionHeading eyebrow="All articles" title="Latest Guides" />
        {hasDemo && <Notice className="mt-6">Articles marked "Demonstration content" are example articles provided while Bravonic Coreteam prepares its own published content.</Notice>}
        <div className="mt-8"><ArticleBrowser articles={articles} /></div>
      </Section>
      <CtaBand />
    </>
  );
}
