import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import bookshopImg from "@/assets/bookshop-interior.jpg";
import selfImg from "@/assets/category-self-publishing.jpg";
import { Button } from "@/components/ui/button";
import { CheckList, CtaBand, Notice, PageHero, Section, SectionHeading, SplitFeature } from "@/components/site/blocks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/publishing-opportunities")({
  head: () => seo("Publishing Opportunities for Authors", "Compare traditional publishing, literary-agent representation, independent presses, self-publishing and hybrid publishing — with clear cautions and preparation steps."),
  component: OpportunitiesPage,
});

const PATHS = [
  { t: "Traditional publishing", d: "A publisher acquires the rights to your book and pays you an advance and royalties. They fund editing, design, printing, distribution and marketing. Many large publishers require submissions through a literary agent.", pros: ["No upfront cost", "Professional team and distribution"], cons: ["Highly selective", "Long timelines; shared control"] },
  { t: "Literary-agent representation", d: "An agent represents your work to publishers and negotiates on your behalf. Representation is usually the gateway to larger traditional publishers.", pros: ["Access to agent-only publishers", "Expert negotiation and rights management"], cons: ["Competitive", "Commission on earnings"] },
  { t: "Independent publishing", d: "Small and independent presses publish fewer titles, often with a specific focus. Some accept unagented submissions directly.", pros: ["Closer relationships", "Some open to direct submissions"], cons: ["Smaller advances (or none)", "More limited distribution"] },
  { t: "Self-publishing", d: "You act as the publisher, commissioning editing, design and formatting yourself and publishing through platforms such as Amazon KDP.", pros: ["Full control", "Faster to market; higher royalty share"], cons: ["You pay all costs", "You lead all marketing"] },
  { t: "Hybrid publishing", d: "Hybrid models vary widely. Typically the author pays towards publishing costs in exchange for services and a higher royalty share.", pros: ["Professional services with more author control"], cons: ["Author pays — costs can be substantial", "Quality and practices vary greatly"] },
];

function OpportunitiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Publishing opportunities"
        title="Explore the Pathways Open to Your Book"
        description="Every book — and every author — is different. Understanding the main publishing routes helps you choose deliberately rather than by default."
        image={bookshopImg}
      >
        <Button asChild variant="gold" size="lg"><Link to="/free-assessment">Request a Free Book Assessment</Link></Button>
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Pathways" title="The Main Routes to Publication" />
        <div className="mt-12 space-y-6">
          {PATHS.map((p, i) => (
            <article key={p.t} className="grid gap-6 border border-border bg-card p-7 md:grid-cols-[auto_1.4fr_1fr] md:gap-10">
              <span className="font-display text-5xl text-gold">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-3xl text-navy">{p.t}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{p.d}</p>
              </div>
              <div className="grid gap-4 text-sm sm:grid-cols-2 md:grid-cols-1">
                <div><p className="font-bold uppercase tracking-wider text-success">Advantages</p><CheckList className="mt-2" items={p.pros} /></div>
                <div><p className="font-bold uppercase tracking-wider text-warning">Considerations</p><CheckList className="mt-2" items={p.cons} /></div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 flex gap-4 border border-warning/40 bg-warning-soft p-6">
          <AlertTriangle className="size-5 shrink-0 text-warning" />
          <div className="text-sm leading-relaxed">
            <p className="font-semibold text-navy">A caution on hybrid and paid publishing offers</p>
            <p className="mt-1 text-muted-foreground">
              Before paying any publishing company, ask exactly what you receive, who owns your rights and files, how books will be
              distributed, and what happens if you want to leave. Be wary of pressure to sign quickly, guaranteed sales claims, or
              offers that look like traditional contracts but require large payments from you.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="cream">
        <div className="grid gap-12 lg:grid-cols-3">
          <div>
            <h3 className="text-3xl text-navy">Understanding publishing contracts</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">A contract defines the rights you grant, for which formats and territories, for how long, and how and when you are paid. Read every clause, and seek qualified advice before signing.</p>
          </div>
          <div>
            <h3 className="text-3xl text-navy">Rights and royalties</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Royalties are your share of sales income. Rights — print, ebook, audio, translation, film — can be retained or licensed separately. Knowing which rights you keep matters long-term.</p>
          </div>
          <div>
            <h3 className="text-3xl text-navy">Preparing a manuscript</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Finish and revise the manuscript, confirm genre and word count, prepare a query and synopsis, and format to standard conventions or the specific guidelines requested.</p>
          </div>
        </div>
      </Section>

      <Section>
        <SplitFeature image={selfImg} imageAlt="An author working at a laptop beside printed proof copies">
          <SectionHeading eyebrow="Our role" title="How Bravonic Coreteam Helps You Explore" />
          <p className="mt-6 leading-relaxed text-muted-foreground">
            We help you research and understand publishing opportunities, assess how your materials compare with the requirements you
            are targeting, and identify agents who may suit your book.
          </p>
          <Notice className="mt-6">
            Bravonic Coreteam does not guarantee access to agents or publishers, literary representation or publishing contracts. Final
            decisions always rest with independent agents and publishers.
          </Notice>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="navy" size="lg"><Link to="/author-services">View Author Services</Link></Button>
            <Button asChild variant="outline" size="lg"><Link to="/agent-research">Literary-Agent Research</Link></Button>
          </div>
        </SplitFeature>
      </Section>
      <CtaBand />
    </>
  );
}
