import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/site";

export type FeaturedAuthorSummary = {
  slug: string;
  author_name: string;
  book_title: string;
  amazon_url: string | null;
  agent_name: string | null;
  agency: string | null;
  publisher: string | null;
  imprint: string | null;
  author_photo_url: string | null;
  cover_url: string | null;
};

export function TypographicCover({ title, author }: { title: string; author: string }) {
  return (
    <div className="flex aspect-[2/3] w-full flex-col justify-between border border-gold/40 bg-navy p-4 text-navy-foreground">
      <span className="h-px w-8 bg-gold" />
      <p className="font-display text-xl leading-tight">{title}</p>
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-gold">{author}</p>
    </div>
  );
}

export function FeaturedAuthorCard({ a }: { a: FeaturedAuthorSummary }) {
  return (
    <article className="card-lift flex h-full flex-col border border-border bg-card">
      <div className="grid grid-cols-[1fr_1.1fr] gap-4 p-5">
        <div className="relative">
          <BookCover src={a.cover_url} title={a.book_title} author={a.author_name} />
        </div>
        <div className="flex flex-col">
          {a.author_photo_url ? (
            <img src={a.author_photo_url} alt={a.author_name} loading="lazy" className="size-14 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="flex size-14 items-center justify-center rounded-full bg-secondary font-display text-xl text-navy">
              {initials(a.author_name)}
            </span>
          )}
          <h3 className="mt-3 text-2xl text-navy">{a.author_name}</h3>
          <p className="font-display text-lg italic text-muted-foreground">{a.book_title}</p>
        </div>
      </div>
      <dl className="mx-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-border pt-4 text-sm">
        {a.agent_name && (<><dt className="text-muted-foreground">Agent</dt><dd className="font-medium">{a.agent_name}</dd></>)}
        {a.agency && (<><dt className="text-muted-foreground">Agency</dt><dd className="font-medium">{a.agency}</dd></>)}
        {a.publisher && (<><dt className="text-muted-foreground">Publisher</dt><dd className="font-medium">{a.publisher}</dd></>)}
        {a.imprint && (<><dt className="text-muted-foreground">Imprint</dt><dd className="font-medium">{a.imprint}</dd></>)}
      </dl>
      <div className="mt-auto flex flex-wrap gap-2 p-5">
        {a.amazon_url && (
          <Button asChild variant="outline" size="sm">
            <a href={a.amazon_url} target="_blank" rel="noopener noreferrer">
              View Book <ExternalLink />
            </a>
          </Button>
        )}
        <Button asChild variant="navy" size="sm">
          <Link to="/authors/$slug" params={{ slug: a.slug }}>Publishing Details</Link>
        </Button>
      </div>
    </article>
  );
}

export type FeaturedBook = {
  id: string;
  author_slug: string;
  title: string;
  year: number | null;
  publisher: string | null;
  imprint: string | null;
  cover_url: string | null;
  book_url: string | null;
  source_label: string | null;
  source_url: string | null;
  author_name?: string;
};

/** A book cover that falls back to a typographic cover if the image is missing. */
export function BookCover({ src, title, author, className }: { src: string | null; title: string; author: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <TypographicCover title={title} author={author} />;
  return (
    <img
      src={src}
      alt={`Cover of ${title}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className ?? "aspect-[2/3] w-full bg-secondary object-cover shadow-[var(--shadow-card)]"}
    />
  );
}

export function BookTile({ b, author, showAuthor = false }: { b: FeaturedBook; author: string; showAuthor?: boolean }) {
  const cover = <BookCover src={b.cover_url} title={b.title} author={author} />;
  return (
    <figure className="group flex flex-col">
      {showAuthor ? (
        <Link to="/authors/$slug" params={{ slug: b.author_slug }} className="block transition-transform duration-300 group-hover:-translate-y-1" aria-label={`${b.title} by ${author}`}>
          {cover}
        </Link>
      ) : b.book_url ? (
        <a href={b.book_url} target="_blank" rel="noopener noreferrer" className="block transition-transform duration-300 group-hover:-translate-y-1" aria-label={`${b.title} (opens in a new tab)`}>
          {cover}
        </a>
      ) : (
        cover
      )}
      <figcaption className="mt-3">
        <p className="font-display text-lg leading-tight text-navy">{b.title}</p>
        {showAuthor && <p className="text-sm text-muted-foreground">{author}</p>}
        <p className="mt-1 text-xs text-muted-foreground">
          {[b.imprint ?? b.publisher, b.year].filter(Boolean).join(" · ")}
        </p>
        {!showAuthor && b.source_url && (
          <a href={b.source_url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-navy underline decoration-gold underline-offset-4">
            Source: {b.source_label ?? "reference"} <ExternalLink className="size-3" />
          </a>
        )}
      </figcaption>
    </figure>
  );
}

export const INDUSTRY_EXAMPLES_NOTE =
  "These examples are provided to help authors understand the publishing industry and explore publicly available publishing information. They do not represent Bravonic Coreteam clients or partnerships.";
