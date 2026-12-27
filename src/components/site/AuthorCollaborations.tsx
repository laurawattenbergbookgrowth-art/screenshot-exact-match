import { getRouteApi, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { COLLABORATION_CATEGORIES, collaborationSelection } from "@/lib/author-collaborations";
import { SectionHeading } from "./blocks";

const homeRoute = getRouteApi("/");

export function AuthorCollaborations() {
  const search = homeRoute.useSearch();
  const { authors, total, activeCategory } = collaborationSelection(search.collaboration, search.allAuthors);
  return (
    <section id="author-collaborations" aria-labelledby="author-collaborations-title" className="scroll-mt-36 bg-secondary py-20 md:py-28">
      <div className="container-editorial">
        <div id="author-collaborations-title">
          <SectionHeading eyebrow="Author collaborations" title="Authors We've Worked With, 2026" intro="Remarkable Authors. Extraordinary Stories. Meaningful Publishing Collaborations." />
        </div>
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">
          Meet the authors our team has worked with, shared with their permission. We respect the confidentiality of each collaboration and keep private project materials private.
        </p>
        <nav aria-label="Author collaboration categories" className="mt-8 flex flex-wrap gap-2">
          {[{ id: "all", label: "All Authors" }, ...COLLABORATION_CATEGORIES].map((category) => (
            <Button key={category.id} asChild variant={activeCategory === category.id ? "navy" : "outline"} className="h-auto min-h-11 whitespace-normal px-4 py-3 text-left">
              <Link to="/" hash="author-collaborations" search={(previous) => {
                const next = { ...previous };
                delete next.allAuthors;
                if (category.id === "all") delete next.collaboration;
                else next.collaboration = category.id;
                return next;
              }} resetScroll={false} aria-current={activeCategory === category.id ? "true" : undefined}>
                {category.label}
              </Link>
            </Button>
          ))}
        </nav>
        <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">Showing {authors.length} of {total} authors</p>
        <div id="collaboration-cards" className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {authors.map((author) => (
            <article key={author.name} aria-label={author.name} className="min-w-0 border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-md">
              <div aria-hidden="true" className="flex size-14 items-center justify-center border border-gold/40 bg-secondary font-display text-2xl text-navy">
                {author.name.split(" ").map((part) => part[0]).join("")}
              </div>
              <p className="mt-6 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold">Author collaboration · 2026</p>
              <h3 className="mt-2 break-words text-2xl text-navy">{author.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{COLLABORATION_CATEGORIES.find((category) => category.id === author.category)?.label}</p>
              <div className="mt-5 border-t border-border pt-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Book</p>
                <a href={author.bookUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block break-words font-display text-xl text-navy underline decoration-gold/60 underline-offset-4 hover:decoration-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                  {author.bookTitle}
                </a>
                <Button asChild variant="outline" className="mt-4">
                  <a href={author.bookUrl} target="_blank" rel="noopener noreferrer" aria-label={`View Book: ${author.bookTitle} (opens in a new tab)`}>View Book <span aria-hidden="true">↗</span></a>
                </Button>
              </div>
            </article>
          ))}
        </div>
        {(total > authors.length || search.allAuthors) && (
          <Button asChild variant="navy" size="lg" className="mt-8">
            <Link to="/" hash="author-collaborations" search={(previous) => {
              const next = { ...previous };
              if (search.allAuthors) delete next.allAuthors;
              else next.allAuthors = true;
              return next;
            }} resetScroll={false} aria-controls="collaboration-cards" aria-expanded={Boolean(search.allAuthors)}>
              {search.allAuthors ? "Show Fewer Authors" : "View All Authors"}
            </Link>
          </Button>
        )}
        <div className="mt-12 border-t border-gold/40 pt-10">
          <h3 className="text-3xl text-navy md:text-4xl">Your Publishing Journey Could Be Next.</h3>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            Explore professional support with manuscript refinement, submission materials and literary-agent research. Tell us about your book and the next step you want to take.
          </p>
          <Button asChild variant="navy" size="lg" className="mt-6">
            <Link to="/contact">Start Your Publishing Journey</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}