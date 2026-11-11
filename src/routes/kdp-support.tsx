import { createFileRoute, Link } from "@tanstack/react-router";
import kdpImg from "@/assets/category-kdp.jpg";
import formattingImg from "@/assets/category-formatting.jpg";
import { Button } from "@/components/ui/button";
import { CtaBand, Notice, PageHero, Section, SectionHeading, SplitFeature, TopicGrid } from "@/components/site/blocks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/kdp-support")({
  head: () => seo("Amazon KDP Support Services", "KDP book formatting, book description optimisation, keyword and category research, A+ Content design, listing improvement, marketing guidance and author branding."),
  component: KdpPage,
});

function KdpPage() {
  return (
    <>
      <PageHero eyebrow="Amazon KDP support" title="Support for Authors Publishing on Amazon KDP" description="Practical help preparing and improving your Kindle Direct Publishing books — kept separate from our publishing-opportunity services so you always know what you are choosing." image={kdpImg}>
        <Button asChild variant="gold" size="lg"><Link to="/contact">Request a Quotation</Link></Button>
      </PageHero>
      <Section>
        <SectionHeading eyebrow="Services" title="What We Can Help With" intro="Each service is quoted individually based on your book and the scope you need." />
        <div className="mt-12">
          <TopicGrid
            items={[
              { title: "KDP book formatting", body: "Print interiors and reflowable ebooks prepared to current KDP specifications, with consistent headings, spacing and front matter." },
              { title: "Book description optimisation", body: "A reader-focused description that signals genre, introduces character and stakes, and reads well on the product page." },
              { title: "Keyword and category research", body: "Researching accurate, relevant keywords and categories so your book reaches the readers most likely to enjoy it." },
              { title: "A+ Content design", body: "Visual modules for your product page that extend your book's look and message, following Amazon's content rules." },
              { title: "Book listing improvement", body: "A review of your existing listing — title, subtitle, description, categories and imagery — with prioritised recommendations." },
              { title: "Book marketing guidance", body: "A realistic, sustainable plan for launch and beyond, matched to your time and budget." },
              { title: "Author branding", body: "Consistent author name, bio, imagery and messaging across your book pages, website and profiles." },
            ]}
          />
        </div>
      </Section>
      <Section tone="cream">
        <SplitFeature image={formattingImg} imageAlt="Printed book interior page spreads laid out on a designer's table">
          <SectionHeading eyebrow="How it works" title="A Clear, Agreed Process" />
          <ol className="mt-6 space-y-4">
            {["Tell us about your book and what you need", "We confirm scope, timeline and a quotation", "Work begins once you approve the quotation", "Deliverables are shared in your client portal"].map((s, i) => (
              <li key={s} className="flex gap-4"><span className="font-display text-3xl text-gold">{i + 1}</span><span className="pt-2">{s}</span></li>
            ))}
          </ol>
          <Notice className="mt-6">We do not guarantee rankings, visibility or sales. Amazon's policies and specifications change — we work to the current published guidelines.</Notice>
          <Button asChild variant="navy" size="lg" className="mt-8"><Link to="/contact">Request a Quotation</Link></Button>
        </SplitFeature>
      </Section>
      <CtaBand title="Exploring Traditional Publishing Too?" description="If you are also considering literary agents or traditional publishers, start with a free submission-readiness assessment." />
    </>
  );
}
