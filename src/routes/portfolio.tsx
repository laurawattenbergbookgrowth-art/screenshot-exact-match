import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import formattingImg from "@/assets/category-formatting.jpg";
import { CtaBand, EmptyState, Notice, PageHero, Section } from "@/components/site/blocks";
import { DemoBadge } from "@/components/site/ArticleCard";
import { portfolioQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/portfolio")({
  head: () => seo("Samples and Portfolio", "Query-letter, synopsis, assessment, agent research, Amazon description, KDP formatting, A+ Content and author branding samples."),
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  component: PortfolioPage,
});

const AREAS = ["Query-letter examples", "Synopsis examples", "Manuscript assessments", "Literary-agent research examples", "Amazon book descriptions", "KDP formatting samples", "A+ Content designs", "Author branding", "Publishing-related projects"];

function PortfolioPage() {
  const { data: samples } = useSuspenseQuery(portfolioQuery);
  return (
    <>
      <PageHero eyebrow="Samples & portfolio" title="Examples of Our Work" description="Samples are clearly labelled: demonstration work is created to illustrate structure and approach, and is never presented as a client project." image={formattingImg} compact />
      <Section>
        <Notice className="mb-10">Items marked "Demonstration content" use invented books and are not actual client projects.</Notice>
        <div className="mb-10 flex flex-wrap gap-2">{AREAS.map((a) => <span key={a} className="border border-border bg-card px-3 py-1.5 text-xs font-semibold text-navy">{a}</span>)}</div>
        {samples.length === 0 ? (
          <EmptyState title="Samples coming soon" />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {samples.map((s) => (
              <article key={s.id} className="flex flex-col border border-border bg-card">
                {s.image_url && <img src={s.image_url} alt={s.title} loading="lazy" className="aspect-[16/9] w-full object-cover" />}
                <div className="p-7">
                  <div className="flex flex-wrap items-center gap-2"><span className="eyebrow">{s.category}</span>{s.is_demo && <DemoBadge />}</div>
                  <h2 className="mt-3 text-3xl text-navy">{s.title}</h2>
                  {s.description && <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>}
                  {s.content && <div className="prose-editorial mt-5 border-t border-border pt-5 text-[0.95rem]"><ReactMarkdown>{s.content}</ReactMarkdown></div>}
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
      <CtaBand />
    </>
  );
}
