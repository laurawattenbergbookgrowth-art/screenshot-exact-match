import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { ResearchForm } from "@/components/site/request-forms";
import researchImg from "@/assets/agent-research-desk.jpg";
import agentImg from "@/assets/agent-desk.jpg";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { SignInPrompt } from "@/components/site/form";
import { CheckList, CtaBand, Notice, PageHero, Section, SectionHeading, SplitFeature } from "@/components/site/blocks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/agent-research")({
  head: () => seo("Literary-Agent Research Service", "A paid, tailored research service identifying literary agents who may suit your book based on genre, category, audience, word count and agency submission policies."),
  component: AgentResearchPage,
});

function AgentResearchPage() {
  const { user, loading } = useAuth();
  return (
    <>
      <PageHero eyebrow="Paid research service" title="Explore Literary Agents Who May Suit Your Book" description="A tailored, researched shortlist of literary agents whose stated interests and submission policies appear to match your book." image={researchImg} />
      <Section>
        <SplitFeature image={agentImg} imageAlt="An agent's desk with query letters">
          <SectionHeading eyebrow="What we research" title="Matching Your Book to Agent Interests" />
          <p className="mt-6 leading-relaxed text-muted-foreground">We use publicly available information from agency websites, published wish lists and submission guidelines to identify agents who may be a fit, considering:</p>
          <CheckList className="mt-5" items={["Book genre and category", "Target audience", "Manuscript word count", "Agent interests and current wish lists", "Agency submission policies and open/closed status", "Relevant publishing experience"]} />
        </SplitFeature>
      </Section>
      <Section tone="cream">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-6">
            <SectionHeading eyebrow="How it works" title="From Request to Shortlist" />
            <ol className="space-y-4">
              {["Submit a research request with your book details", "We review the scope and send a quotation to your portal", "Once you accept, research begins", "Your researched shortlist, with official links and notes, is delivered to your portal"].map((s, i) => (
                <li key={s} className="flex gap-4"><span className="font-display text-3xl text-gold">{i + 1}</span><span className="pt-2 text-sm">{s}</span></li>
              ))}
            </ol>
            <Notice>
              Literary-agent research is a <strong>separate paid Bravonic service</strong>. Payment covers our research time only. It is
              not a payment to any literary agent, does not buy access to representation, and does not guarantee any response, offer or contract.
            </Notice>
            <p className="text-sm text-muted-foreground">Best results come when your materials are ready. Not sure? <Link to="/free-assessment" className="font-semibold text-navy underline">Start with a free assessment.</Link></p>
          </div>
          <div>
            {loading ? (
              <div className="flex h-64 items-center justify-center border border-border bg-card"><Loader2 className="size-6 animate-spin text-gold" /></div>
            ) : user ? (
              <ResearchForm />
            ) : (
              <SignInPrompt title="Sign in to request agent research" redirect="/agent-research">
                Research requests, quotations and deliverables are managed privately in your client portal.
              </SignInPrompt>
            )}
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

