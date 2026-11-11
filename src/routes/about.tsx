import { createFileRoute, Link } from "@tanstack/react-router";
import bookshopImg from "@/assets/bookshop-interior.jpg";
import discussionImg from "@/assets/editorial-discussion.jpg";
import { Button } from "@/components/ui/button";
import { CtaBand, PageHero, Section, SectionHeading, SplitFeature, TopicGrid } from "@/components/site/blocks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("About Bravonic Coreteam", "Who we are, why we exist and how we help authors understand publishing, prepare their submission materials and make informed decisions."),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title="Helping Authors Make Informed Publishing Decisions" description="Bravonic Coreteam is an author-support service focused on clarity, preparation and transparency." image={bookshopImg} />
      <Section>
        <SplitFeature image={discussionImg} imageAlt="Manuscript pages being reviewed at a table">
          <SectionHeading eyebrow="Who we are" title="Bravonic Coreteam" />
          <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
            <p>Bravonic Coreteam helps authors understand publishing opportunities, prepare their books and submission materials, assess their readiness for literary-agent and publisher submissions, and explore suitable publishing pathways.</p>
            <p>We are not a literary agency or a publishing house. We do not represent authors, and we never sell access to agents or publishers. Our role is to help you understand the industry and take your next step with confidence.</p>
          </div>
        </SplitFeature>
      </Section>
      <Section tone="cream">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Why we exist" title="The Challenge Authors Face" />
            <p className="mt-6 leading-relaxed text-muted-foreground">
              Publishing has its own language, conventions and expectations. Each agent and publisher sets different requirements, and
              information is scattered. Many capable writers struggle not because of their book, but because the path to submission is
              unclear. We exist to make that path easier to understand.
            </p>
          </div>
          <div>
            <SectionHeading eyebrow="Our approach" title="Research, Preparation, Transparency" />
            <p className="mt-6 leading-relaxed text-muted-foreground">
              We start with the requirements you are targeting and compare your materials against them. We explain clearly what is free
              and what is paid, we introduce independent specialists only when you ask, and we never promise outcomes that are decided by
              independent agents and publishers.
            </p>
          </div>
        </div>
      </Section>
      <Section>
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Our mission</p>
          <blockquote className="mt-5 font-display text-3xl leading-snug text-navy md:text-4xl">
            “To help authors better understand the publishing industry, prepare their submission materials and explore publishing opportunities with greater clarity.”
          </blockquote>
          <span className="rule-gold mx-auto mt-8" />
        </div>
        <div className="mt-16">
          <TopicGrid
            items={[
              { title: "Transparency", body: "Clear explanations of what each service is, what it costs and what it cannot do." },
              { title: "Professionalism", body: "Careful, well-presented work that respects publishing-industry standards." },
              { title: "Author-focused support", body: "Your goals and your book come first — you decide every next step." },
              { title: "Research and preparation", body: "Decisions grounded in published guidelines and checked information." },
              { title: "Integrity", body: "No invented results, no implied partnerships, no guaranteed outcomes." },
              { title: "Clear communication", body: "Plain language, honest timelines and updates you can follow in your portal." },
            ]}
          />
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Button asChild variant="navy" size="lg"><Link to="/team">Meet the team</Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/contact">Contact us</Link></Button>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
