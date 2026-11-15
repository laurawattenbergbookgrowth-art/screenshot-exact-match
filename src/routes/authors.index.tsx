import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bookshopImg from "@/assets/bookshop-interior.jpg";
import { CtaBand, EmptyState, Notice, PageHero, PublishingPathway, Section, SectionHeading } from "@/components/site/blocks";
import { BookTile, FeaturedAuthorCard, INDUSTRY_EXAMPLES_NOTE } from "@/components/site/FeaturedAuthorCard";
import { featuredAuthorsQuery, featuredBooksQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/authors/")({
  head: () => seo("Discover Authors and Their Publishing Journeys", "Publishing-industry examples showing how authors, literary agents and publishers work together, using verified public information."),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(featuredAuthorsQuery), context.queryClient.ensureQueryData(featuredBooksQuery)]),
  component: AuthorsPage,
});

function AuthorsPage() {
  const { data: authors } = useSuspenseQuery(featuredAuthorsQuery);
  const { data: books } = useSuspenseQuery(featuredBooksQuery);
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
      {books.length > 0 && (
        <Section>
          <SectionHeading eyebrow="The bookshelf" title="More Books From These Publishing Journeys" intro="Further titles by these authors, as listed by their literary agencies, publishers and official websites. Select a cover to see the full publishing details." />
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {books.map((b) => <BookTile key={b.id} b={b} author={b.author_name} showAuthor />)}
          </div>
        </Section>
      )}
      <CtaBand />
    </>
  );
}
