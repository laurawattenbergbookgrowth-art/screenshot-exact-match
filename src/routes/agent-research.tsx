import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";
import researchImg from "@/assets/agent-research-desk.jpg";
import agentImg from "@/assets/agent-desk.jpg";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, SelectField, SignInPrompt } from "@/components/site/form";
import { CheckList, CtaBand, Notice, PageHero, Section, SectionHeading, SplitFeature } from "@/components/site/blocks";
import { CATEGORIES, GENRES } from "@/lib/site";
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
          <p className="mt-6 leading-relaxed text-muted-foreground">We use publicly available information — agency websites, published wish lists and submission guidelines — to identify agents who may be a fit, considering:</p>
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

const schema = z.object({
  book_title: z.string().trim().min(1, "Please enter your book title").max(200),
  genre: z.string().min(1, "Please choose a genre"),
  category: z.string().min(1, "Please choose a category"),
  target_audience: z.string().trim().min(3, "Please describe your audience").max(300),
  word_count: z.string().regex(/^\d{1,7}$/, "Enter the word count as a number"),
  comparable_titles: z.string().max(500),
  scope: z.string().trim().min(10, "Tell us a little about what you need").max(2000),
});

export function ResearchForm({ onDone }: { onDone?: () => void }) {
  const { user } = useAuth();
  const [f, setF] = useState({ book_title: "", genre: "", category: "", target_audience: "", word_count: "", comparable_titles: "", scope: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) {
      const er: Record<string, string> = {};
      r.error.issues.forEach((i) => (er[String(i.path[0])] = i.message));
      return setErrors(er);
    }
    setErrors({});
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("research_requests").insert({
      user_id: user.id, book_title: f.book_title.trim(), genre: f.genre, category: f.category, target_audience: f.target_audience.trim(),
      word_count: Number(f.word_count), comparable_titles: f.comparable_titles.trim() || null, scope: f.scope.trim(),
    });
    setBusy(false);
    if (error) return toast.error("We couldn't submit your request. Please try again.");
    toast.success("Research request submitted.");
    setDone(true);
    onDone?.();
  }

  if (done) {
    return (
      <div className="border border-border bg-card p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-success" />
        <h3 className="mt-4 text-3xl text-navy">Request received</h3>
        <p className="mt-2 text-muted-foreground">We'll review the scope and send a quotation to your portal.</p>
        <Button asChild variant="navy" className="mt-6"><Link to="/portal/requests">View my requests</Link></Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-9">
      <h3 className="text-3xl text-navy">Request literary-agent research</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Book title" htmlFor="r_title" required error={errors.book_title} className="sm:col-span-2"><Input id="r_title" value={f.book_title} onChange={(e) => set("book_title", e.target.value)} className="h-11" /></Field>
        <Field label="Genre" htmlFor="r_genre" required error={errors.genre}><SelectField id="r_genre" value={f.genre} onChange={(v) => set("genre", v)} options={GENRES} /></Field>
        <Field label="Category" htmlFor="r_cat" required error={errors.category}><SelectField id="r_cat" value={f.category} onChange={(v) => set("category", v)} options={CATEGORIES} /></Field>
        <Field label="Target audience" htmlFor="r_aud" required error={errors.target_audience}><Input id="r_aud" value={f.target_audience} onChange={(e) => set("target_audience", e.target.value)} className="h-11" /></Field>
        <Field label="Manuscript word count" htmlFor="r_wc" required error={errors.word_count}><Input id="r_wc" inputMode="numeric" value={f.word_count} onChange={(e) => set("word_count", e.target.value.replace(/[^\d]/g, ""))} className="h-11" /></Field>
        <Field label="Comparable titles" htmlFor="r_comp" error={errors.comparable_titles} className="sm:col-span-2"><Input id="r_comp" value={f.comparable_titles} onChange={(e) => set("comparable_titles", e.target.value)} className="h-11" /></Field>
        <Field label="What would you like researched?" htmlFor="r_scope" required error={errors.scope} hint="E.g. number of agents, territories (US/UK), any agents to exclude." className="sm:col-span-2"><Textarea id="r_scope" rows={4} value={f.scope} onChange={(e) => set("scope", e.target.value)} className="bg-card" /></Field>
      </div>
      <Button type="submit" variant="gold" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Request a quotation</Button>
    </form>
  );
}
