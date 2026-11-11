import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Quote } from "lucide-react";
import bookshopImg from "@/assets/bookshop-interior.jpg";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/site/form";
import { CtaBand, EmptyState, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { showcaseQuery } from "@/lib/queries";
import { initials } from "@/lib/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/our-authors")({
  head: () => seo("Our Authors, Published Books and Feedback", "Authors who have worked with Bravonic Coreteam, verified publishing outcomes, genuine testimonials and an author feedback form."),
  loader: ({ context }) => context.queryClient.ensureQueryData(showcaseQuery),
  component: OurAuthorsPage,
});

function OurAuthorsPage() {
  const { data } = useSuspenseQuery(showcaseQuery);
  const authors = data.showcase.filter((s) => s.kind === "author");
  const books = data.showcase.filter((s) => s.kind === "book");
  return (
    <>
      <PageHero eyebrow="Our authors" title="Authors We Have Worked With" description="Every author, book and testimonial shown here is genuine and published with permission." image={bookshopImg} compact />
      <Section>
        <SectionHeading eyebrow="Our authors" title="Our Authors" intro="Only authors who have worked with Bravonic Coreteam, and who have given permission to be featured, appear here." />
        <div className="mt-10">
          {authors.length === 0 ? (
            <EmptyState title="Author profiles coming soon">We will feature authors here once their participation and permission have been confirmed.</EmptyState>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {authors.map((a) => (
                <article key={a.id} className="border border-border bg-card p-7 text-center">
                  {a.image_url ? <img src={a.image_url} alt={a.name} className="mx-auto size-24 rounded-full object-cover" /> : <span className="mx-auto flex size-24 items-center justify-center rounded-full bg-secondary font-display text-3xl text-navy">{initials(a.name)}</span>}
                  <h3 className="mt-4 text-2xl text-navy">{a.name}</h3>
                  {a.book_title && <p className="font-display italic text-muted-foreground">{a.book_title}</p>}
                  {a.description && <p className="mt-3 text-sm text-muted-foreground">{a.description}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      </Section>
      <Section tone="cream">
        <SectionHeading eyebrow="Published books" title="Published Books" intro="Verified publishing outcomes only, with a clear description of Bravonic Coreteam's actual role." />
        <div className="mt-10">
          {books.length === 0 ? (
            <EmptyState title="No published outcomes listed yet">Verified outcomes will be listed here with an accurate account of our involvement.</EmptyState>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {books.map((b) => (
                <article key={b.id} className="flex gap-5 border border-border bg-card p-6">
                  {b.image_url && <img src={b.image_url} alt={`Cover of ${b.book_title ?? b.name}`} className="h-36 w-24 object-cover" />}
                  <div>
                    <h3 className="text-2xl text-navy">{b.book_title ?? b.name}</h3>
                    <p className="text-sm text-muted-foreground">by {b.name}</p>
                    {b.bravonic_role && <p className="mt-3 text-sm"><span className="font-semibold text-navy">Our role: </span>{b.bravonic_role}</p>}
                    {b.external_url && <a href={b.external_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-navy underline">View book</a>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow="Testimonials" title="What Authors Say" />
        <div className="mt-10">
          {data.testimonials.length === 0 ? (
            <EmptyState title="Testimonials coming soon">We only publish genuine feedback from real authors, with their permission.</EmptyState>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {data.testimonials.map((t) => (
                <blockquote key={t.id} className="border-l-2 border-gold bg-ivory p-7">
                  <Quote className="size-6 text-gold" />
                  <p className="mt-3 font-display text-2xl leading-snug text-navy">{t.quote}</p>
                  <footer className="mt-4 text-sm font-semibold">{t.name}{t.context && <span className="font-normal text-muted-foreground"> · {t.context}</span>}</footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </Section>
      <Section tone="cream">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="Author feedback" title="Share Your Experience" intro="Worked with us? We would value your honest feedback. We will only publish it if you give permission." />
            <Button asChild variant="link" className="mt-6 px-0"><Link to="/portfolio">View samples and portfolio →</Link></Button>
          </div>
          <FeedbackForm />
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

const schema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email"),
  service_used: z.string().max(200),
  message: z.string().trim().min(10, "Please write a little more").max(3000),
});

function FeedbackForm() {
  const { user } = useAuth();
  const [f, setF] = useState({ full_name: "", email: "", service_used: "", message: "" });
  const [permission, setPermission] = useState(false);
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
      return void setErrors(er);
    }
    setErrors({});
    setBusy(true);
    const { error } = await supabase.from("author_feedback").insert({ user_id: user?.id ?? null, full_name: f.full_name.trim(), email: f.email.trim(), service_used: f.service_used.trim() || null, message: f.message.trim(), permission_to_publish: permission });
    setBusy(false);
    if (error) return void toast.error("We couldn't send your feedback. Please try again.");
    setDone(true);
  }
  if (done) return <div className="border border-border bg-card p-10 text-center"><CheckCircle2 className="mx-auto size-12 text-success" /><h3 className="mt-4 text-3xl text-navy">Thank you for your feedback</h3></div>;
  return (
    <form onSubmit={submit} noValidate className="space-y-5 border border-border bg-card p-6 md:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="fb_name" required error={errors["full_name"]}><Input id="fb_name" value={f.full_name} onChange={(e) => set("full_name", e.target.value)} className="h-11" /></Field>
        <Field label="Email address" htmlFor="fb_email" required error={errors["email"]}><Input id="fb_email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} className="h-11" /></Field>
        <Field label="Service used" htmlFor="fb_svc" error={errors["service_used"]} className="sm:col-span-2"><Input id="fb_svc" value={f.service_used} onChange={(e) => set("service_used", e.target.value)} className="h-11" /></Field>
        <Field label="Your feedback" htmlFor="fb_msg" required error={errors["message"]} className="sm:col-span-2"><Textarea id="fb_msg" rows={5} value={f.message} onChange={(e) => set("message", e.target.value)} className="bg-card" /></Field>
      </div>
      <label className="flex items-start gap-3 text-sm"><Checkbox checked={permission} onCheckedChange={(v) => setPermission(v === true)} className="mt-0.5" /> I give permission for Bravonic Coreteam to publish this feedback with my name.</label>
      <Button type="submit" variant="navy" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Send feedback</Button>
    </form>
  );
}
