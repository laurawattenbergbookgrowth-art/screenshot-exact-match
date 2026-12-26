import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, CircleDashed, FileWarning, PenLine, Search, XCircle } from "lucide-react";
import heroImg from "@/assets/hero-manuscript-study.jpg";
import discussionImg from "@/assets/editorial-discussion.jpg";
import agentImg from "@/assets/agent-desk.jpg";
import publisherImg from "@/assets/publisher-printing.jpg";
import checklistImg from "@/assets/assessment-checklist.jpg";
import editorImg from "@/assets/editor-markup.jpg";
import researchImg from "@/assets/agent-research-desk.jpg";
import { Button } from "@/components/ui/button";
import { CheckList, CtaBand, EmptyState, Notice, PublishingPathway, Section, SectionHeading, SplitFeature } from "@/components/site/blocks";
import { BookCover, FeaturedAuthorCard } from "@/components/site/FeaturedAuthorCard";
import { featuredAuthorsQuery, featuredBooksQuery, siteSettingsQuery } from "@/lib/queries";
import { RESOURCE_CATEGORIES } from "@/lib/site";
import { AuthorCollaborations } from "@/components/site/AuthorCollaborations";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { collaboration?: string; allAuthors?: boolean } => ({
    ...(typeof search["collaboration"] === "string" ? { collaboration: search["collaboration"] } : {}),
    ...(search["allAuthors"] === true ? { allAuthors: true } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Bravonic Coreteam | Publishing Opportunities & Submission Readiness for Authors" },
      { name: "description", content: "Understand literary agents and publishers, request a free submission-readiness assessment and explore literary-agent research for your book." },
      { property: "og:title", content: "Bravonic Coreteam | Your Book Has Potential" },
      { property: "og:description", content: "Publishing guidance, free submission-readiness assessments and literary-agent research for authors." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(featuredAuthorsQuery), context.queryClient.ensureQueryData(featuredBooksQuery), context.queryClient.ensureQueryData(siteSettingsQuery)]),
  component: HomePage,
});

const STEPS = [
  { t: "Tell Us About Your Book", d: "Share your book details and publishing goals." },
  { t: "Share Submission Requirements", d: "Provide the guidelines of the literary agent or publisher you are interested in." },
  { t: "Receive a Free Assessment", d: "We compare your available materials with the requirements you provide." },
  { t: "Understand What Needs Attention", d: "See what is ready, incomplete, missing or needs improvement." },
  { t: "Choose Your Next Step", d: "Improve your materials independently or request an introduction to an independent specialist." },
  { t: "Explore Suitable Agents", d: "When your materials are ready, request a tailored literary-agent research service." },
];

const CATEGORY_BLURBS: Record<string, string> = {
  "amazon-kdp-guides": "Prepare, list and maintain your book on Kindle Direct Publishing.",
  "book-marketing-tips": "Sustainable ways to help readers discover your book.",
  "self-publishing-advice": "Decisions, budgets and workflows for independent authors.",
  "literary-agent-guidance": "Queries, synopses and researching agents.",
  "traditional-publishing": "What happens from acquisition to publication.",
  "book-formatting": "Manuscript, print and ebook conventions.",
  "author-branding": "Presenting yourself and your work consistently.",
  "publishing-industry-insights": "How the business works and how to read an offer.",
};

function HomePage() {
  const { data: authors } = useSuspenseQuery(featuredAuthorsQuery);
  const { data: books } = useSuspenseQuery(featuredBooksQuery);
  const { data: settings } = useSuspenseQuery(siteSettingsQuery);
  const headline = settings?.hero_headline || "Your Book Has Potential. Let's Explore Where It Can Go.";
  const description =
    settings?.hero_description ||
    "Discover publishing opportunities, understand literary-agent expectations and prepare your book for its next step. Bravonic Coreteam helps authors move forward with clarity and confidence.";

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-navy-deep text-navy-foreground">
        <img src={heroImg} alt="A writer reviewing a printed manuscript in a book-lined study" width={1792} height={1024} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="hero-scrim absolute inset-0 -z-10" />
        <div className="container-editorial grid min-h-[78vh] items-center py-24">
          <div className="max-w-2xl">
            <p className="eyebrow">Helping Authors Navigate Publishing Opportunities</p>
            <h1 className="mt-5 text-5xl leading-[1.02] text-navy-foreground md:text-7xl">{headline}</h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-navy-foreground/85">{description}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button asChild variant="gold" size="xl">
                <Link to="/publishing-opportunities">Explore Your Publishing Opportunities</Link>
              </Button>
              <Button asChild variant="light" size="xl">
                <Link to="/free-assessment">Request a Free Book Assessment</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="border-t border-navy-foreground/10 bg-navy-deep/70 backdrop-blur">
          <ol className="container-editorial grid grid-cols-2 gap-y-4 py-5 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-navy-foreground/75 md:grid-cols-5">
            {["Understand publishing", "Assess your readiness", "Improve your materials", "Explore suitable agents", "Take your next step"].map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span className="text-gold">{String(i + 1).padStart(2, "0")}</span> {s}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* INTRO */}
      <Section>
        <SplitFeature image={discussionImg} imageAlt="Two people reviewing manuscript pages and book proofs at an editorial table">
          <SectionHeading
            eyebrow="Who we are"
            title="Helping Authors Navigate the Publishing Industry"
            intro={
              <>
                <p>
                  Publishing can be complicated, particularly when you are exploring literary agents, traditional publishers and the
                  professional submission requirements each of them sets.
                </p>
                <p className="mt-4">
                  Bravonic Coreteam is an author-support service. We help you understand how these processes work, check how your
                  materials compare with the requirements you are targeting, and prepare for your next step with clarity. We are not a
                  literary agency or a publisher, and we never promise representation or a contract.
                </p>
              </>
            }
          />
          <Button asChild variant="link" className="mt-6 px-0 text-base">
            <Link to="/about">Learn about our approach <ArrowRight /></Link>
          </Button>
        </SplitFeature>
      </Section>

      {/* AGENTS */}
      <Section tone="cream">
        <SplitFeature reverse image={agentImg} imageAlt="A literary agent's desk with stacks of printed query letters and manuscripts">
          <SectionHeading eyebrow="Literary agents" title="Why Literary Agents Matter" />
          <div className="mt-6 space-y-4 text-[0.98rem] leading-relaxed text-muted-foreground">
            <p>
              A literary agent represents an author's work to publishers, submits it to suitable editors and negotiates the contract.
              Most large traditional publishers accept submissions mainly through agents, which makes representation an important
              step on that route.
            </p>
            <p>
              Agents usually earn a commission from the author's income on the books they sell, rather than charging reading fees.
              They evaluate submissions against their own interests, their list and the materials they request.
            </p>
          </div>
          <CheckList
            className="mt-6"
            items={[
              "Each agent publishes their own submission guidelines and genre interests",
              "A query letter, synopsis and sample pages are commonly requested",
              "Following the stated requirements exactly is the first professional test",
              "A finished, revised manuscript comes before approaching agents",
            ]}
          />
          <Button asChild variant="navy" size="lg" className="mt-8">
            <Link to="/literary-agents">Explore Literary Agents</Link>
          </Button>
        </SplitFeature>
      </Section>

      {/* PUBLISHERS */}
      <Section>
        <SplitFeature image={publisherImg} imageAlt="Freshly bound navy hardcover books stacked in a printing facility">
          <SectionHeading eyebrow="Publishers" title="Discover the Role of Publishers" />
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {[
              ["Contracts", "Set out the rights licensed, payments, delivery dates and obligations of both sides."],
              ["Advances & royalties", "An advance is paid against future royalties, a percentage of sales income."],
              ["Distribution", "Publishers supply bookshops, libraries and online retailers through sales channels."],
              ["Marketing & publicity", "Campaigns, review copies and media outreach help readers find the book."],
              ["Rights & licensing", "Translation, audio and other rights may be licensed to third parties."],
              ["Traditional vs self", "Traditional publishers invest and pay you; self-publishing makes you the publisher."],
            ].map(([t, d]) => (
              <div key={t} className="border-l border-gold/60 pl-4">
                <h3 className="text-xl text-navy">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
          <Button asChild variant="navy" size="lg" className="mt-8">
            <Link to="/publishers">Explore Publishers</Link>
          </Button>
        </SplitFeature>
      </Section>

      {/* PROCESS */}
      <Section tone="navy">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow">How Bravonic Coreteam helps</p>
            <h2 className="mt-3 text-4xl text-navy-foreground md:text-5xl">Your Next Publishing Step Starts With Preparation</h2>
            <span className="rule-gold mt-6" />
            <p className="mt-6 text-navy-foreground/75">
              A clear, six-step journey from understanding your options to exploring agents who may suit your book.
            </p>
            <Button asChild variant="gold" size="lg" className="mt-8">
              <Link to="/free-assessment">Start with a free assessment</Link>
            </Button>
          </div>
          <ol className="grid gap-px overflow-hidden border border-navy-foreground/10 bg-navy-foreground/10 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.t} className="group bg-navy p-7 transition-colors hover:bg-navy-deep">
                <span className="font-display text-5xl text-gold">{i + 1}</span>
                <h3 className="mt-3 text-2xl text-navy-foreground">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-foreground/70">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* FREE ASSESSMENT */}
      <Section tone="cream">
        <SplitFeature image={checklistImg} imageAlt="A manuscript beside a submission checklist with tick marks">
          <SectionHeading
            eyebrow="Free · Submission readiness"
            title="Not Sure If Your Book Is Ready for Submission?"
            intro="Before approaching a literary agent or publisher, it is important to understand what their submission guidelines require. Our free assessment helps you compare your available materials against the specific requirements you provide."
          />
          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {[
              [CheckCircle2, "Materials that meet the stated requirements"],
              [CircleDashed, "Materials that are partially prepared"],
              [XCircle, "Missing documents"],
              [FileWarning, "Areas that need improvement"],
              [ArrowRight, "Recommended next steps"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof CheckCircle2;
              return (
                <li key={label as string} className="flex items-start gap-3 text-sm">
                  <I className="mt-0.5 size-4 shrink-0 text-gold" />
                  {label as string}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-xs text-muted-foreground">
            The assessment compares your materials with the requirements you supply. It is not a review, approval or endorsement by any
            literary agent or publisher.
          </p>
          <Button asChild variant="gold" size="lg" className="mt-6">
            <Link to="/free-assessment">Request Your Free Assessment</Link>
          </Button>
        </SplitFeature>
      </Section>

      {/* SPECIALIST */}
      <Section>
        <SplitFeature reverse image={editorImg} imageAlt="An editor marking up a printed manuscript with a red pencil">
          <SectionHeading eyebrow="Free introductions" title="Need Help Preparing Your Submission Materials?" />
          <div className="mt-6 space-y-4 text-[0.98rem] leading-relaxed text-muted-foreground">
            <p>
              After your assessment you choose what happens next. You may improve your materials independently, or request a free
              introduction to an independent specialist whose skills match the task, including editing, query letters, synopses, formatting and more.
            </p>
            <p>
              The introduction is free. Any professional work, including fees and scope, is arranged directly between you and the
              independent specialist, and you are always free to decline.
            </p>
          </div>
          <Button asChild variant="navy" size="lg" className="mt-8">
            <Link to="/specialist-support"><PenLine /> Explore Specialist Support</Link>
          </Button>
        </SplitFeature>
      </Section>

      {/* AGENT RESEARCH */}
      <Section tone="cream">
        <SplitFeature image={researchImg} imageAlt="A research desk with notes, index cards and a laptop spreadsheet">
          <SectionHeading eyebrow="Paid research service" title="Explore Literary Agents Who May Suit Your Book" />
          <p className="mt-6 text-[0.98rem] leading-relaxed text-muted-foreground">
            When your materials are ready, Bravonic Coreteam can research potentially suitable literary agents for your book, based on:
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Book genre", "Book category", "Target audience", "Manuscript word count", "Agent interests", "Agency submission policies", "Relevant publishing experience"].map((t) => (
              <span key={t} className="border border-gold/50 bg-card px-3 py-1.5 text-xs font-semibold text-navy">{t}</span>
            ))}
          </div>
          <Notice className="mt-6">
            Literary-agent research is a separate paid Bravonic service, quoted individually. Payment is for our research. It is never a
            payment to an agent or for access to representation.
          </Notice>
          <Button asChild variant="navy" size="lg" className="mt-8">
            <Link to="/agent-research"><Search /> Explore Agent Research</Link>
          </Button>
        </SplitFeature>
      </Section>

      {/* FEATURED AUTHORS */}
      <Section>
        <SectionHeading
          eyebrow="Publishing industry examples"
          title="Discover Authors and Their Publishing Journeys"
          intro="See how the author, literary agent and publisher relationship works in practice through publicly available publishing information."
        />
        <div className="mt-10">
          <PublishingPathway />
        </div>
        <div className="mt-12">
          {authors.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {authors.slice(0, 6).map((a) => (
                <FeaturedAuthorCard key={a.slug} a={a} />
              ))}
            </div>
          ) : (
            <EmptyState title="Profiles are being verified">
              Each author, agent and publisher detail is checked against reliable public sources before it is published here. Verified
              profiles will appear in this section.
            </EmptyState>
          )}
        </div>
        {books.length > 0 && (
          <div className="mt-14">
            <p className="eyebrow">From the bookshelf</p>
            <div className="mt-5 grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {books.slice(0, 16).map((b) => (
                <Link key={b.id} to="/authors/$slug" params={{ slug: b.author_slug }} aria-label={`${b.title} by ${b.author_name}`} className="block transition-transform duration-300 hover:-translate-y-1">
                  <BookCover src={b.cover_url} title={b.title} author={b.author_name} />
                </Link>
              ))}
            </div>
          </div>
        )}
        <Button asChild variant="link" className="mt-4 px-0 text-base">
          <Link to="/authors">View all publishing journeys <ArrowRight /></Link>
        </Button>
      </Section>

      <AuthorCollaborations />

      {/* RESOURCES */}
      <Section tone="cream">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Resource Centre" title="Guides for Every Stage of Publishing" />
          <Button asChild variant="navy" size="lg">
            <Link to="/resources">Visit the Resource Centre</Link>
          </Button>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {RESOURCE_CATEGORIES.map((c) => (
            <Link key={c.slug} to="/resources/$category" params={{ category: c.slug }} className="card-lift img-zoom group block border border-border bg-card">
              <div className="overflow-hidden">
                <img src={c.image} alt="" loading="lazy" width={1152} height={768} className="aspect-[3/2] w-full object-cover" />
              </div>
              <div className="p-5">
                <h3 className="text-xl text-navy">{c.name}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{CATEGORY_BLURBS[c.slug]}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.14em] text-gold">
                  Read guides <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
