import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PenLine, Users } from "lucide-react";
import { IntroForm } from "@/components/site/request-forms";
import editorImg from "@/assets/editor-markup.jpg";
import { CheckList, CtaBand, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { specialistCategoriesQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/specialist-support")({
  head: () => seo("Independent Specialist Support", "Improve your submission materials independently or request a free introduction to an independent editor, proofreader or publishing specialist."),
  loader: ({ context }) => context.queryClient.ensureQueryData(specialistCategoriesQuery),
  component: SpecialistPage,
});

function SpecialistPage() {
  const { data: categories } = useSuspenseQuery(specialistCategoriesQuery);
  return (
    <>
      <PageHero eyebrow="Specialist support" title="Get the Right Support for Your Submission Preparation" description="Two equally valid options — choose the one that suits your time, skills and budget." image={editorImg} compact />
      <Section>
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="border border-border bg-card p-8 md:p-10">
            <PenLine className="size-8 text-gold" strokeWidth={1.4} />
            <p className="eyebrow mt-5">Option one</p>
            <h2 className="mt-2 text-4xl text-navy">Improve Your Materials Independently</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Many authors prefer to revise their own materials. This option gives you full control over your preparation process and
              lets you develop skills you'll use throughout your writing career. It may involve additional research, learning, time,
              practice and access to suitable tools — and our Resource Centre is there to help.
            </p>
          </article>
          <article className="border border-gold/60 bg-navy p-8 text-navy-foreground md:p-10">
            <Users className="size-8 text-gold" strokeWidth={1.4} />
            <p className="eyebrow mt-5">Option two</p>
            <h2 className="mt-2 text-4xl text-navy-foreground">Request an Independent Specialist Introduction</h2>
            <p className="mt-4 leading-relaxed text-navy-foreground/80">Request a free introduction to an independent specialist whose skills match the work you need.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {categories.map((c) => <span key={c.id} className="border border-navy-foreground/20 px-2.5 py-1 text-xs">{c.name}</span>)}
            </div>
          </article>
        </div>
        <div className="mt-10 border border-border bg-secondary p-8">
          <h3 className="text-3xl text-navy">Please note</h3>
          <CheckList className="mt-5 grid gap-x-10 md:grid-cols-2" items={[
            "The introduction from Bravonic Coreteam is free.",
            "Specialists are independent professionals.",
            "They are not automatically employees or representatives of Bravonic Coreteam.",
            "Specialists set their own fees.",
            "Any paid work is agreed directly between you and the specialist.",
            "You are free to decline an introduction or choose another professional.",
          ]} />
        </div>
      </Section>
      <Section tone="cream" id="request">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <SectionHeading eyebrow="Free introduction" title="Request an Introduction" intro="Tell us which service you need and a little about your project. We'll be in touch about a suitable independent specialist." />
          <IntroForm categories={categories.map((c) => c.name)} />
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

