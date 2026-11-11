import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import agentImg from "@/assets/agent-desk.jpg";
import envelopesImg from "@/assets/category-agent-guidance.jpg";
import researchImg from "@/assets/agent-research-desk.jpg";
import { Button } from "@/components/ui/button";
import { CheckList, CtaBand, EmptyState, Notice, PageHero, Section, SectionHeading, SplitFeature, TopicGrid } from "@/components/site/blocks";
import { agentsQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/literary-agents")({
  head: () => seo("Literary Agents: How Representation Works", "Learn what literary agents do, how representation works, what agents look for in submissions and how to research agents for your book."),
  loader: ({ context }) => context.queryClient.ensureQueryData(agentsQuery),
  component: LiteraryAgentsPage,
});

function LiteraryAgentsPage() {
  const { data: agents } = useSuspenseQuery(agentsQuery);
  return (
    <>
      <PageHero
        eyebrow="Literary agents"
        title="Understanding Literary Agents and Representation"
        description="A practical guide to how agents work with authors, what they look for in submissions and how to prepare before you approach them."
        image={agentImg}
      >
        <Button asChild variant="gold" size="lg"><Link to="/free-assessment">Request a Free Book Assessment</Link></Button>
        <Button asChild variant="light" size="lg"><Link to="/agent-research">Literary-Agent Research</Link></Button>
      </PageHero>

      <Section>
        <SplitFeature image={envelopesImg} imageAlt="Letters and envelopes beside a manuscript box">
          <SectionHeading eyebrow="Introduction" title="What Literary Agents Do" />
          <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
            <p>
              A literary agent is a publishing professional who represents authors. They help prepare a manuscript or proposal for
              submission, approach editors they believe will be interested, and negotiate the terms of any offer.
            </p>
            <p>
              Agents often stay involved throughout a book's life — reviewing royalty statements, managing subsidiary rights such as
              translation or audio, and advising on an author's longer-term career.
            </p>
            <p>
              Reputable agents are typically paid a commission on the author's earnings from deals they negotiate. Be cautious of anyone
              who asks for an upfront fee to represent you.
            </p>
          </div>
        </SplitFeature>
      </Section>

      <Section tone="cream">
        <SectionHeading eyebrow="The essentials" title="How Literary Representation Works" />
        <div className="mt-12">
          <TopicGrid
            items={[
              { title: "How agents work with authors", body: "Once an agent offers representation, you usually sign an agency agreement. The agent may suggest revisions before submitting to publishers, then manage the submission and negotiation." },
              { title: "What agents look for", body: "A compelling, well-written book that fits their list and market, a clear pitch, and an author who has followed their guidelines and presents professionally." },
              { title: "Researching literary agents", body: "Start with agency websites, agent wish lists and interviews. Note each agent's genres, recent deals and current submission status — some close to queries periodically." },
              { title: "Agent interests and genres", body: "Agents specialise. Sending a thriller to an agent who represents only picture books wastes both your time. Match your book to their stated interests." },
              { title: "Submission guidelines", body: "Every agency sets its own requirements. Follow them exactly: what to send, how to send it, and how they respond." },
              { title: "Query letters", body: "A one-page letter introducing your book — title, genre, word count, a short pitch of the story and stakes, and a brief bio." },
              { title: "Book synopses", body: "A concise summary of the whole story, including the ending, written in present tense. Length requirements vary by agent." },
              { title: "Manuscript samples", body: "Usually the opening pages or chapters, formatted cleanly. Send exactly what is requested — not more, not a different chapter." },
              { title: "Common submission mistakes", body: "Querying before the manuscript is finished, ignoring guidelines, generic greetings, wrong genre, excessive length or attaching files when asked not to." },
            ]}
          />
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Before you submit" title="How Authors Can Prepare" />
            <CheckList
              className="mt-8"
              items={[
                "Finish and revise your manuscript (fiction) or prepare a full proposal (non-fiction)",
                "Confirm your genre, category and an accurate word count",
                "Draft a query letter and a synopsis, then refine them",
                "Build a researched list of agents whose interests match your book",
                "Read each agent's current guidelines and keep a submission tracker",
                "Consider an independent assessment of your materials against those guidelines",
              ]}
            />
            <Button asChild variant="navy" size="lg" className="mt-8"><Link to="/free-assessment">Check your submission readiness</Link></Button>
          </div>
          <div className="border border-border bg-secondary p-8">
            <p className="eyebrow">Paid service</p>
            <h3 className="mt-3 text-3xl text-navy">Bravonic Literary-Agent Research</h3>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              When your materials are ready, we can research literary agents who may suit your book based on genre, category, audience,
              word count, agent interests and agency submission policies. You receive a researched shortlist with official links.
            </p>
            <Notice className="mt-5 bg-card">
              This is a separate paid research service quoted individually. It is not payment to any agent and does not buy access to
              representation. No outcome is guaranteed.
            </Notice>
            <Button asChild variant="gold" size="lg" className="mt-6"><Link to="/agent-research">Explore Agent Research</Link></Button>
          </div>
        </div>
      </Section>

      <Section tone="cream">
        <SectionHeading
          eyebrow="Agent profiles"
          title="Literary-Agent Profiles"
          intro="Profiles are published only after their details have been checked against official agency sources. Listing here does not imply any affiliation with, or endorsement of, Bravonic Coreteam."
        />
        <div className="mt-10">
          {agents.length === 0 ? (
            <EmptyState title="Verified agent profiles coming soon">
              We are checking agent information against official agency websites. Verified profiles will be listed here with links to
              each agency's own submission guidelines.
            </EmptyState>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {agents.map((a) => (
                <article key={a.id} className="card-lift border border-border bg-card p-7">
                  <h3 className="text-2xl text-navy">{a.name}</h3>
                  {a.agency && <p className="text-sm font-semibold uppercase tracking-wider text-gold">{a.agency}</p>}
                  {a.genres && <p className="mt-4 text-sm"><span className="text-muted-foreground">Genres & categories: </span>{a.genres}</p>}
                  {a.submission_preferences && <p className="mt-2 text-sm"><span className="text-muted-foreground">Submission preferences: </span>{a.submission_preferences}</p>}
                  {a.public_info && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.public_info}</p>}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {a.website_url && <Button asChild size="sm" variant="outline"><a href={a.website_url} target="_blank" rel="noopener noreferrer">Official website <ExternalLink /></a></Button>}
                    {a.guidelines_url && <Button asChild size="sm" variant="outline"><a href={a.guidelines_url} target="_blank" rel="noopener noreferrer">Submission guidelines <ExternalLink /></a></Button>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </Section>

      <Section>
        <SplitFeature reverse image={researchImg} imageAlt="Research notes and index cards on a desk">
          <SectionHeading eyebrow="Further reading" title="Literary-Agent Guidance Articles" intro="Explore articles on reading guidelines, writing query letters and more in our Resource Centre." />
          <Button asChild variant="navy" size="lg" className="mt-8">
            <Link to="/resources/$category" params={{ category: "literary-agent-guidance" }}>Read agent guidance</Link>
          </Button>
        </SplitFeature>
      </Section>
      <CtaBand />
    </>
  );
}
