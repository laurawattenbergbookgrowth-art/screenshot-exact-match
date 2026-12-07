import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CtaBand, Notice, PublishingPathway, Section, SectionHeading } from "@/components/site/blocks";
import { BookCover, BookTile, INDUSTRY_EXAMPLES_NOTE } from "@/components/site/FeaturedAuthorCard";
import { featuredAuthorQuery } from "@/lib/queries";
import { formatDate, initials } from "@/lib/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/authors/$slug")({
  loader: async ({ context, params }) => {
    const a = await context.queryClient.ensureQueryData(featuredAuthorQuery(params.slug));
    if (!a) throw notFound();
    return { name: a.author_name, book: a.book_title, cover: a.cover_url?.startsWith("https://") ? a.cover_url : null };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(`${loaderData.name} | ${loaderData.book}: Publishing Details`, `The author, literary agent and publisher behind ${loaderData.book} by ${loaderData.name}, from verified public information.`, loaderData.cover ?? undefined)
      : { meta: [{ title: "Profile unavailable | Bravonic Coreteam" }, { name: "robots", content: "noindex" }] },
  component: AuthorProfile,
});

function AuthorProfile() {
  const { slug } = Route.useParams();
  const { data: a } = useSuspenseQuery(featuredAuthorQuery(slug));
  if (!a) return null;
  const refs = (a.reference_links as { label: string; url: string }[] | null) ?? [];
  return (
    <>
      <section className="bg-secondary">
        <div className="container-editorial grid gap-12 py-16 md:grid-cols-[280px_1fr] md:py-20">
          <div className="mx-auto w-56 md:w-full">
            <BookCover src={a.cover_url} title={a.book_title} author={a.author_name} className="aspect-[2/3] w-full bg-secondary object-cover shadow-[var(--shadow-lift)]" />
            {a.cover_credit && <p className="mt-2 text-xs text-muted-foreground">Cover: {a.cover_credit}</p>}
          </div>
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link to="/authors" className="hover:text-navy">Publishing Journeys</Link> / {a.author_name}</nav>
            <div className="mt-6 flex items-center gap-4">
              {a.author_photo_url ? <img src={a.author_photo_url} alt={a.author_name} className="size-20 rounded-full object-cover" /> : <span aria-hidden className="flex size-20 items-center justify-center rounded-full bg-card font-display text-3xl text-navy">{initials(a.author_name)}</span>}
              <div>
                <h1 className="text-4xl text-navy md:text-6xl">{a.author_name}</h1>
                {a.author_photo_credit && <p className="text-xs text-muted-foreground">Photo: {a.author_photo_credit}</p>}
              </div>
            </div>
            <p className="mt-4 font-display text-3xl italic text-muted-foreground">{a.book_title}</p>
            {a.book_summary && <p className="mt-4 max-w-2xl leading-relaxed">{a.book_summary}</p>}
            <dl className="mt-8 grid max-w-2xl gap-px border border-border bg-border sm:grid-cols-2">
              {[["Literary agent", a.agent_name], ["Literary agency", a.agency], ["Publisher", a.publisher], ["Imprint", a.imprint]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="bg-card p-4"><dt className="eyebrow">{k}</dt><dd className="mt-1 font-display text-2xl text-navy">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              {a.amazon_url && <Button asChild variant="navy" size="lg"><a href={a.amazon_url} target="_blank" rel="noopener noreferrer">View Book <ExternalLink /></a></Button>}
            </div>
          </div>
        </div>
      </section>
      {a.books.length > 0 && (
        <Section tone="cream">
          <SectionHeading eyebrow="More from this author" title={`More books by ${a.author_name}`} intro="Further titles listed by the author's literary agency, publisher or official website. Each links to its source." />
          <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            <div className="col-span-1">
              <BookTile b={{ id: "main", author_slug: a.slug, title: a.book_title, year: null, publisher: a.publisher, imprint: a.imprint, cover_url: a.cover_url, book_url: a.amazon_url, source_label: null, source_url: null }} author={a.author_name} />
            </div>
            {a.books.map((b) => <BookTile key={b.id} b={b} author={a.author_name} />)}
          </div>
        </Section>
      )}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            {a.author_bio && (<><h2 className="text-3xl text-navy">About the author</h2><p className="mt-4 leading-relaxed text-muted-foreground">{a.author_bio}</p></>)}
            <h2 className="mt-10 text-3xl text-navy">How this book reached readers</h2>
            <div className="mt-6"><PublishingPathway /></div>
          </div>
          <aside className="space-y-6">
            <Notice>{INDUSTRY_EXAMPLES_NOTE}</Notice>
            {refs.length > 0 && (
              <div className="border border-border p-6">
                <h3 className="text-2xl text-navy">Sources</h3>
                <ul className="mt-3 space-y-2 text-sm">{refs.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-navy underline decoration-gold underline-offset-4">{r.label} <ExternalLink className="size-3" /></a></li>)}</ul>
                <p className="mt-4 text-xs text-muted-foreground">Last checked {formatDate(a.updated_at)}.</p>
              </div>
            )}
          </aside>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
