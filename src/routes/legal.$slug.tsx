import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { Notice } from "@/components/site/blocks";
import { LEGAL_CONTENT } from "@/lib/legal";
import { LEGAL_PAGES } from "@/lib/site";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/legal/$slug")({
  loader: ({ params }) => {
    const page = LEGAL_CONTENT[params.slug];
    if (!page) throw notFound();
    return { title: page.title, intro: page.intro };
  },
  head: ({ loaderData }) => (loaderData ? seo(loaderData.title, loaderData.intro) : { meta: [{ title: "Policy | Bravonic Coreteam" }, { name: "robots", content: "noindex" }] }),
  component: LegalPage,
});

function LegalPage() {
  const { slug } = Route.useParams();
  const page = LEGAL_CONTENT[slug]!;
  return (
    <>
      <header className="bg-secondary">
        <div className="container-editorial py-16">
          <p className="eyebrow">Policies</p>
          <h1 className="mt-3 text-4xl text-navy md:text-6xl">{page.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{page.intro}</p>
        </div>
      </header>
      <div className="container-editorial grid gap-12 py-14 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Policies" className="lg:sticky lg:top-40 lg:self-start">
          <ul className="space-y-1 text-sm">
            {LEGAL_PAGES.map((p) => (
              <li key={p.slug}>
                <Link to="/legal/$slug" params={{ slug: p.slug }} className={cn("block border-l-2 px-3 py-1.5", p.slug === slug ? "border-gold font-semibold text-navy" : "border-transparent text-muted-foreground hover:text-navy")}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl">
          <Notice className="mb-8">This page explains our policies in plain language. It is general information, not jurisdiction-specific legal advice.</Notice>
          <div className="prose-editorial"><ReactMarkdown>{page.body}</ReactMarkdown></div>
        </div>
      </div>
    </>
  );
}
