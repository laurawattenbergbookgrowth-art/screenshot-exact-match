import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { UserRound } from "lucide-react";
import discussionImg from "@/assets/editorial-discussion.jpg";
import { CtaBand, PageHero, Section } from "@/components/site/blocks";
import { teamQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/team")({
  head: () => seo("Our Team", "Meet the people behind Bravonic Coreteam's author-support services."),
  loader: ({ context }) => context.queryClient.ensureQueryData(teamQuery),
  component: TeamPage,
});

function TeamPage() {
  const { data: team } = useSuspenseQuery(teamQuery);
  return (
    <>
      <PageHero eyebrow="Our team" title="The People Behind Bravonic Coreteam" description="Meet our team, led by founder Abdulsalam, supporting authors through preparation, research and publishing guidance." image={discussionImg} compact />
      <Section>
        {team.length === 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-dashed border-border bg-ivory p-8 text-center">
                <span className="mx-auto flex size-28 items-center justify-center rounded-full bg-secondary"><UserRound className="size-10 text-muted-foreground" /></span>
                <p className="mt-5 text-2xl text-navy">Team profile</p>
                <p className="mt-1 text-sm text-muted-foreground">Placeholder. Details to be added.</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => (
              <article key={m.id} className="card-lift border border-border bg-card">
                {m.photo_url ? <img src={m.photo_url} alt={m.name} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" /> : <div className="flex aspect-[4/5] items-center justify-center bg-secondary"><UserRound className="size-12 text-muted-foreground" /></div>}
                <div className="p-6">
                  <h2 className="text-3xl text-navy">{m.name}</h2>
                  {m.title && <p className="text-sm font-semibold uppercase tracking-wider text-gold">{m.title}</p>}
                  {m.bio && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{m.bio}</p>}
                  {m.responsibilities && <p className="mt-3 text-sm"><span className="font-semibold text-navy">Responsibilities: </span>{m.responsibilities}</p>}
                  {m.experience && <p className="mt-2 text-sm"><span className="font-semibold text-navy">Experience: </span>{m.experience}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
      <CtaBand />
    </>
  );
}
