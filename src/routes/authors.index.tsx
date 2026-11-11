import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bookshopImg from "@/assets/bookshop-interior.jpg";
import { CtaBand, EmptyState, Notice, PageHero, PublishingPathway, Section, SectionHeading } from "@/components/site/blocks";
import { FeaturedAuthorCard, INDUSTRY_EXAMPLES_NOTE } from "@/components/site/FeaturedAuthorCard";
import { featuredAuthorsQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/authors/")({
  head: () => seo("Discover Authors and Their Publishing Journeys", "Publishing-industry examples showing how authors, literary agents and publishers work together, using verified public information."),
  loader: ({ context }) => context.queryClient.ensureQueryData(featuredAuthorsQuery),
  component: AuthorsPage,
});

function AuthorsPage() {
  const { data: authors } = useSuspenseQuery(featuredAuthorsQuery);
  return (
    <>
      <PageHero eyebrow="Publishing industry examples" title="Discover Authors and Their Publishing Journeys" description="Real-world examples of how the author, literary agent and publisher relationship works — based on publicly available information." image={bookshopImg} compact />
      <Section>
        <SectionHeading eyebrow="The pathway" title="Author → Literary Agent → Publisher" intro="Each party plays a distinct role in traditional publishing." />
        <div className="mt-10"><PublishingPathway /></div>
      </Section>
      <Section tone="cream">
        <Notice className="mb-10">{INDUSTRY_EXAMPLES_NOTE}</Notice>
        {authors.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{authors.map((a) => <FeaturedAuthorCard key={a.slug} a={a} />)}</div>
        ) : (
          <EmptyState title="Profiles are being verified">
            Every book title, agent, agency, publisher and imprint is checked against reliable public sources before a profile is
            published. Verified profiles will appear here.
          </EmptyState>
        )}
      </Section>
      <CtaBand />
    </>
  );
}
