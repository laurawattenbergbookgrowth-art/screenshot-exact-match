import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, SelectField } from "@/components/site/form";
import { CATEGORIES, GENRES } from "@/lib/site";

const researchSchema = z.object({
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
    const r = researchSchema.safeParse(f);
    if (!r.success) {
      const er: Record<string, string> = {};
      r.error.issues.forEach((i) => (er[String(i.path[0])] = i.message));
      return void setErrors(er);
    }
    setErrors({});
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("research_requests").insert({
      user_id: user.id, book_title: f.book_title.trim(), genre: f.genre, category: f.category, target_audience: f.target_audience.trim(),
      word_count: Number(f.word_count), comparable_titles: f.comparable_titles.trim() || null, scope: f.scope.trim(),
    });
    setBusy(false);
    if (error) return void toast.error("We couldn't submit your request. Please try again.");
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
        <Field label="Book title" htmlFor="r_title" required error={errors["book_title"]} className="sm:col-span-2"><Input id="r_title" value={f.book_title} onChange={(e) => set("book_title", e.target.value)} className="h-11" /></Field>
        <Field label="Genre" htmlFor="r_genre" required error={errors["genre"]}><SelectField id="r_genre" value={f.genre} onChange={(v) => set("genre", v)} options={GENRES} /></Field>
        <Field label="Category" htmlFor="r_cat" required error={errors["category"]}><SelectField id="r_cat" value={f.category} onChange={(v) => set("category", v)} options={CATEGORIES} /></Field>
        <Field label="Target audience" htmlFor="r_aud" required error={errors["target_audience"]}><Input id="r_aud" value={f.target_audience} onChange={(e) => set("target_audience", e.target.value)} className="h-11" /></Field>
        <Field label="Manuscript word count" htmlFor="r_wc" required error={errors["word_count"]}><Input id="r_wc" inputMode="numeric" value={f.word_count} onChange={(e) => set("word_count", e.target.value.replace(/[^\d]/g, ""))} className="h-11" /></Field>
        <Field label="Comparable titles" htmlFor="r_comp" error={errors["comparable_titles"]} className="sm:col-span-2"><Input id="r_comp" value={f.comparable_titles} onChange={(e) => set("comparable_titles", e.target.value)} className="h-11" /></Field>
        <Field label="What would you like researched?" htmlFor="r_scope" required error={errors["scope"]} hint="E.g. number of agents, territories (US/UK), any agents to exclude." className="sm:col-span-2"><Textarea id="r_scope" rows={4} value={f.scope} onChange={(e) => set("scope", e.target.value)} className="bg-card" /></Field>
      </div>
      <Button type="submit" variant="gold" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Request a quotation</Button>
    </form>
  );
}

const introSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email"),
  service: z.string().min(1, "Please choose a service"),
  book_title: z.string().max(200),
  project_description: z.string().trim().min(20, "Please describe your project in a few sentences").max(3000),
});

export function IntroForm({ categories }: { categories: string[] }) {
  const { user } = useAuth();
  const [f, setF] = useState({ full_name: "", email: "", service: "", book_title: "", project_description: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));
  useEffect(() => { if (user?.email) setF((p) => ({ ...p, email: p.email || user.email || "" })); }, [user]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = introSchema.safeParse(f);
    if (!r.success) {
      const er: Record<string, string> = {};
      r.error.issues.forEach((i) => (er[String(i.path[0])] = i.message));
      return void setErrors(er);
    }
    setErrors({});
    setBusy(true);
    const { error } = await supabase.from("specialist_requests").insert({
      user_id: user?.id ?? null, full_name: f.full_name.trim(), email: f.email.trim(), service: f.service, book_title: f.book_title.trim() || null, project_description: f.project_description.trim(),
    });
    setBusy(false);
    if (error) return void toast.error("We couldn't send your request. Please try again.");
    setDone(true);
  }

  if (done) {
    return (
      <div className="border border-border bg-card p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-success" />
        <h3 className="mt-4 text-3xl text-navy">Thank you</h3>
        <p className="mt-2 text-muted-foreground">Your introduction request has been received.{user ? " You can follow its status in your portal." : ""}</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-5 border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="s_name" required error={errors["full_name"]}><Input id="s_name" value={f.full_name} onChange={(e) => set("full_name", e.target.value)} className="h-11" /></Field>
        <Field label="Email address" htmlFor="s_email" required error={errors["email"]}><Input id="s_email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} className="h-11" /></Field>
        <Field label="Service needed" htmlFor="s_service" required error={errors["service"]}><SelectField id="s_service" value={f.service} onChange={(v) => set("service", v)} options={categories} /></Field>
        <Field label="Book title" htmlFor="s_book" error={errors["book_title"]}><Input id="s_book" value={f.book_title} onChange={(e) => set("book_title", e.target.value)} className="h-11" /></Field>
        <Field label="Describe your project" htmlFor="s_desc" required error={errors["project_description"]} className="sm:col-span-2"><Textarea id="s_desc" rows={5} value={f.project_description} onChange={(e) => set("project_description", e.target.value)} className="bg-card" /></Field>
      </div>
      <Button type="submit" variant="navy" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Request free introduction</Button>
    </form>
  );
}
