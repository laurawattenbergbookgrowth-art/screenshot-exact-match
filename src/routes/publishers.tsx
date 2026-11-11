import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import printingImg from "@/assets/publisher-printing.jpg";
import shelvesImg from "@/assets/category-traditional.jpg";
import bookshopImg from "@/assets/bookshop-interior.jpg";
import { Button } from "@/components/ui/button";
import { CheckList, CtaBand, Notice, PageHero, Section, SectionHeading, SplitFeature, TopicGrid } from "@/components/site/blocks";
import { publishersQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/publishers")({
  head: () => seo("Publishers: How Traditional Publishing Works", "Understand what publishers do, acquisitions, contracts, advances and royalties, rights, distribution, marketing and how traditional publishing compares with self-publishing."),
  loader: ({ context }) => context.queryClient.ensureQueryData(publishersQuery),
  component: PublishersPage,
});

function PublishersPage() {
  const { data: publishers } = useSuspenseQuery(publishersQuery);
  return (
    <>
      <PageHero eyebrow="Publishers" title="Discover the Role of Publishers" description="From acquisition to bookshop shelf — a clear explanation of how traditional publishing works and what it means for authors." image={printingImg} />

      <Section>
        <SplitFeature image={shelvesImg} imageAlt="Shelves of uniform hardcover books in a publishing archive">
          <SectionHeading eyebrow="Overview" title="What Publishers Do" />
          <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
            <p>
              A traditional publisher acquires the right to publish a book, then invests in editing, design, production, distribution,
              sales and marketing. In return, the publisher pays the author an advance and royalties as set out in the contract.
            </p>
            <p>
              Large publishing groups are often organised into imprints — smaller publishing units with their own editorial focus and
              identity. Independent and small presses operate in a similar way at a smaller scale.
            </p>
          </div>
        </SplitFeature>
      </Section>

      <Section tone="cream">
        <SectionHeading eyebrow="Inside the process" title="How Traditional Publishing Works" />
        <div className="mt-12">
          <TopicGrid
            items={[
              { title: "Acquisition", body: "An editor who wants a book usually presents it internally — often to editorial, sales and marketing colleagues — before an offer is made." },
              { title: "Submission requirements", body: "Many larger publishers accept submissions mainly through literary agents. Some imprints and smaller presses accept unagented submissions during set windows." },
              { title: "Advances and royalties", body: "The advance is paid against future royalties. Royalties are a percentage of sales income and vary by format and territory." },
              { title: "Publishing contracts", body: "Contracts cover rights granted, territories, formats, payments, delivery, approvals, termination and reversion. Seek qualified advice before signing." },
              { title: "Rights and licensing", body: "Beyond print and ebook, rights may include audio, translation, film and TV. Who controls each is negotiated." },
              { title: "Distribution and placement", body: "Sales teams present titles to retailers and wholesalers. Bookshop placement depends on many commercial decisions." },
              { title: "Marketing and publicity", body: "Publishers plan campaigns, send early copies to reviewers and pitch media. Authors are increasingly expected to contribute too." },
              { title: "Traditional vs self-publishing", body: "Traditional publishers pay you and carry production costs, but control many decisions. Self-publishing gives you control and the costs." },
              { title: "Preparing for publisher submissions", body: "Research each publisher's list and guidelines, prepare a polished manuscript or proposal, and present your book clearly and professionally." },
            ]}
          />
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Compare" title="Traditional Publishing vs Self-Publishing" />
            <div className="mt-8 overflow-hidden border border-border">
              <table className="w-full text-sm">
                <thead className="bg-navy text-left text-navy-foreground">
                  <tr><th className="p-3 font-semibold"></th><th className="p-3 font-semibold">Traditional</th><th className="p-3 font-semibold">Self-publishing</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Upfront cost to author", "None from a legitimate publisher", "Author pays for services"],
                    ["Creative control", "Shared with publisher", "Author decides"],
                    ["Payment", "Advance + royalties", "Retailer royalties"],
                    ["Distribution", "Publisher's sales channels", "Mostly online; print by arrangement"],
                    ["Timeline", "Often a year or more", "Can be much faster"],
                  ].map(([k, a, b]) => (
                    <tr key={k} className="bg-card"><td className="p-3 font-semibold text-navy">{k}</td><td className="p-3 text-muted-foreground">{a}</td><td className="p-3 text-muted-foreground">{b}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Preparation" title="Preparing for Publisher Submissions" />
            <CheckList
              className="mt-8"
              items={[
                "Check whether the publisher or imprint accepts unagented submissions",
                "Read their list to confirm your book fits",
                "Prepare exactly the materials requested, in the stated format",
                "Keep records of where and when you submitted",
                "Be wary of any 'publisher' that requires large upfront payments",
              ]}
            />
            <Button asChild variant="navy" size="lg" className="mt-8"><Link to="/free-assessment">Request a Free Book Assessment</Link></Button>
          </div>
        </div>
      </Section>

      {publishers.length > 0 && (
        <Section tone="cream">
          <SectionHeading eyebrow="Publisher profiles" title="Publisher Profiles" intro="Verified information only. Listing does not imply partnership or endorsement." />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {publishers.map((p) => (
              <article key={p.id} className="card-lift border border-border bg-card p-7">
                <h3 className="text-2xl text-navy">{p.name}</h3>
                {p.imprints && <p className="mt-1 text-sm text-gold">Imprints: {p.imprints}</p>}
                {p.description && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.description}</p>}
                {p.submission_policy && <p className="mt-3 text-sm"><span className="text-muted-foreground">Submissions: </span>{p.submission_policy}</p>}
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.website_url && <Button asChild size="sm" variant="outline"><a href={p.website_url} target="_blank" rel="noopener noreferrer">Official website <ExternalLink /></a></Button>}
                  {p.guidelines_url && <Button asChild size="sm" variant="outline"><a href={p.guidelines_url} target="_blank" rel="noopener noreferrer">Guidelines <ExternalLink /></a></Button>}
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      <Section>
        <SplitFeature reverse image={bookshopImg} imageAlt="An independent bookshop interior with tall shelves">
          <SectionHeading eyebrow="Keep learning" title="Traditional Publishing Resources" intro="Read our guides on what happens after an offer, advances and royalties, and the roles inside a publishing house." />
          <Notice className="mt-6">General information only — not legal or financial advice. For contract questions, consult a qualified professional.</Notice>
          <Button asChild variant="navy" size="lg" className="mt-8"><Link to="/resources/$category" params={{ category: "traditional-publishing" }}>Read the guides</Link></Button>
        </SplitFeature>
      </Section>
      <CtaBand />
    </>
  );
}
