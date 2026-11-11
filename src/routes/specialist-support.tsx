import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2, PenLine, Users } from "lucide-react";
import editorImg from "@/assets/editor-markup.jpg";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, SelectField } from "@/components/site/form";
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

const schema = z.object({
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
    const r = schema.safeParse(f);
    if (!r.success) {
      const er: Record<string, string> = {};
      r.error.issues.forEach((i) => (er[String(i.path[0])] = i.message));
      return setErrors(er);
    }
    setErrors({});
    setBusy(true);
    const { error } = await supabase.from("specialist_requests").insert({
      user_id: user?.id ?? null, full_name: f.full_name.trim(), email: f.email.trim(), service: f.service, book_title: f.book_title.trim() || null, project_description: f.project_description.trim(),
    });
    setBusy(false);
    if (error) return toast.error("We couldn't send your request. Please try again.");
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
        <Field label="Full name" htmlFor="s_name" required error={errors.full_name}><Input id="s_name" value={f.full_name} onChange={(e) => set("full_name", e.target.value)} className="h-11" /></Field>
        <Field label="Email address" htmlFor="s_email" required error={errors.email}><Input id="s_email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} className="h-11" /></Field>
        <Field label="Service needed" htmlFor="s_service" required error={errors.service}><SelectField id="s_service" value={f.service} onChange={(v) => set("service", v)} options={categories} /></Field>
        <Field label="Book title" htmlFor="s_book" error={errors.book_title}><Input id="s_book" value={f.book_title} onChange={(e) => set("book_title", e.target.value)} className="h-11" /></Field>
        <Field label="Describe your project" htmlFor="s_desc" required error={errors.project_description} className="sm:col-span-2"><Textarea id="s_desc" rows={5} value={f.project_description} onChange={(e) => set("project_description", e.target.value)} className="bg-card" /></Field>
      </div>
      <Button type="submit" variant="navy" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Request free introduction</Button>
    </form>
  );
}
