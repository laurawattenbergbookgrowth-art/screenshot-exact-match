import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpenCheck, ClipboardCheck, Compass, FileText, Search, ShoppingBag, Users } from "lucide-react";
import discussionImg from "@/assets/editorial-discussion.jpg";
import { Button } from "@/components/ui/button";
import { CtaBand, Notice, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/author-services")({
  head: () => seo("Author Services", "Publishing opportunity guidance, free submission-readiness assessments, literary-agent research, query and synopsis support, specialist introductions and Amazon KDP support."),
  component: ServicesPage,
});

type Svc = { icon: typeof Compass; title: string; price: string; desc: string; benefits: string[]; process: string[]; cta: { label: string; to: string } };

const SERVICES: Svc[] = [
  { icon: Compass, title: "Publishing Opportunity Guidance", price: "Quote on request", desc: "Helping authors understand publishing pathways and submission expectations, so decisions are informed rather than guessed.", benefits: ["Clarity on traditional, independent and self-publishing routes", "Understanding what agents and publishers typically expect", "A realistic view of next steps"], process: ["Share your book and goals", "We discuss the pathways relevant to you", "You receive practical next steps"], cta: { label: "Request a quotation", to: "/contact" } },
  { icon: ClipboardCheck, title: "Free Submission-Readiness Assessment", price: "Free", desc: "Comparing your available materials with the agent or publisher requirements you supply.", benefits: ["See what is ready, partial or missing", "Explanations and recommended next steps", "Results shared privately in your portal"], process: ["Create a free account", "Submit book details, guidelines and materials", "Receive your results in the portal"], cta: { label: "Request Your Free Assessment", to: "/free-assessment" } },
  { icon: Search, title: "Literary-Agent Research", price: "Paid · quoted individually", desc: "A paid research service identifying potentially suitable agents based on your book and publicly available submission information.", benefits: ["A researched shortlist with official links", "Notes on interests and submission policies", "Saves research time"], process: ["Submit a research request", "Receive a quotation", "Research delivered to your portal"], cta: { label: "Explore Agent Research", to: "/agent-research" } },
  { icon: FileText, title: "Query Letter and Synopsis Support", price: "Quote on request", desc: "Support with preparing professional submission materials, subject to the agreed scope.", benefits: ["Clearer, more professional materials", "Aligned with the guidelines you are targeting"], process: ["Share your drafts and target guidelines", "Agree scope and quotation", "Receive feedback or revised drafts"], cta: { label: "Request a quotation", to: "/contact" } },
  { icon: Users, title: "Independent Specialist Introductions", price: "Free introduction", desc: "Free introductions to independent professionals who may help with specific author needs.", benefits: ["Matched to the task you need", "No obligation — you can decline", "Specialists set their own fees"], process: ["Tell us what you need", "We identify a suitable specialist", "You arrange any work directly"], cta: { label: "Explore Specialist Support", to: "/specialist-support" } },
];

function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Author services" title="Practical Support for Every Publishing Step" description="From understanding your options to preparing materials and researching agents — choose the support that fits where your book is now." image={discussionImg} />
      <Section>
        <SectionHeading eyebrow="Publishing support" title="Our Core Services" intro="Where a price is not shown, we provide an individual quotation based on your project's scope." />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {SERVICES.map((s) => (
            <article key={s.title} className="card-lift flex flex-col border border-border bg-card p-8">
              <div className="flex items-start justify-between gap-4">
                <s.icon className="size-8 text-gold" strokeWidth={1.4} />
                <span className="border border-gold/50 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-navy">{s.price}</span>
              </div>
              <h3 className="mt-5 text-3xl text-navy">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{s.desc}</p>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="eyebrow">Benefits</p>
                  <ul className="mt-2 space-y-1.5 text-sm">{s.benefits.map((b) => <li key={b}>— {b}</li>)}</ul>
                </div>
                <div>
                  <p className="eyebrow">Process</p>
                  <ol className="mt-2 space-y-1.5 text-sm">{s.process.map((b, i) => <li key={b}><span className="text-gold">{i + 1}.</span> {b}</li>)}</ol>
                </div>
              </div>
              <div className="mt-auto pt-7">
                <Button asChild variant="navy"><Link to={s.cta.to}>{s.cta.label}</Link></Button>
              </div>
            </article>
          ))}
          <article className="card-lift flex flex-col border border-gold/60 bg-navy p-8 text-navy-foreground">
            <ShoppingBag className="size-8 text-gold" strokeWidth={1.4} />
            <h3 className="mt-5 text-3xl text-navy-foreground">Amazon KDP Support</h3>
            <p className="mt-3 leading-relaxed text-navy-foreground/75">
              A separate set of services for authors publishing through Kindle Direct Publishing: formatting, descriptions, keyword and
              category research, A+ Content, listing improvements, marketing guidance and author branding.
            </p>
            <div className="mt-auto pt-7">
              <Button asChild variant="gold"><Link to="/kdp-support"><BookOpenCheck /> View KDP Services</Link></Button>
            </div>
          </article>
        </div>
        <Notice className="mt-10">
          Bravonic Coreteam is not a literary agency or publisher. Our services support your preparation and research; they do not
          guarantee representation, publishing contracts, acceptance or sales.
        </Notice>
      </Section>
      <CtaBand />
    </>
  );
}
