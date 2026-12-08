import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import deskImg from "@/assets/agent-desk.jpg";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, SelectField } from "@/components/site/form";
import { PageHero, Section } from "@/components/site/blocks";
import { siteSettingsQuery } from "@/lib/queries";
import { seo } from "@/lib/seo";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => seo("Contact Bravonic Coreteam", "Send an enquiry about assessments, literary-agent research, specialist introductions, Amazon KDP support or quotations."),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery),
  component: ContactPage,
});

const TYPES = ["General enquiry", "Free book assessment", "Literary-agent research", "Specialist introduction", "Amazon KDP support", "Request a quotation", "Client portal help", "Other"];
const schema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email"),
  enquiry_type: z.string().min(1, "Please choose an enquiry type"),
  subject: z.string().trim().min(3, "Please add a subject").max(200),
  message: z.string().trim().min(10, "Please write a little more").max(5000),
});

function ContactPage() {
  const { data: settings } = useSuspenseQuery(siteSettingsQuery);
  const configuredSocials = (settings?.social_links as { label: string; url: string }[] | null) ?? [];
  const socials = configuredSocials.length ? configuredSocials : SOCIAL_LINKS;
  const contactEmail = settings?.contact_email || CONTACT_EMAIL;
  const [f, setF] = useState({ full_name: "", email: "", enquiry_type: "", subject: "", message: "" });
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
    const { error } = await supabase.from("contact_enquiries").insert({ full_name: f.full_name.trim(), email: f.email.trim(), enquiry_type: f.enquiry_type, subject: f.subject.trim(), message: f.message.trim() });
    setBusy(false);
    if (error) return void toast.error("We couldn't send your message. Please try again.");
    setDone(true);
  }

  return (
    <>
      <PageHero eyebrow="Contact" title="Get in Touch" description="Questions about our services, a quotation, or your client portal? Send us a message." image={deskImg} compact />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <aside className="space-y-6">
            <div className="border border-border bg-secondary p-7">
              <h2 className="text-3xl text-navy">Contact details</h2>
              {contactEmail ? (
                <a href={`mailto:${contactEmail}`} className="mt-4 flex items-center gap-2 break-all text-navy underline"><Mail className="size-4 shrink-0 text-gold" /> {contactEmail}</a>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">Please use the form. Every enquiry is received by the Bravonic team.</p>
              )}
              {settings?.contact_note && <p className="mt-4 text-sm text-muted-foreground">{settings.contact_note}</p>}
              {socials.length > 0 && (
                <ul className="mt-5 space-y-1.5 text-sm">{socials.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-navy underline">{s.label}</a></li>)}</ul>
              )}
            </div>
            <p className="text-sm text-muted-foreground">Already a client? Messages about an existing project are best sent from your client portal, where your history is kept together.</p>
          </aside>
          {done ? (
            <div className="border border-border bg-card p-10 text-center"><CheckCircle2 className="mx-auto size-12 text-success" /><h3 className="mt-4 text-3xl text-navy">Message received</h3><p className="mt-2 text-muted-foreground">Thank you. We'll reply to {f.email}.</p></div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5 border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-9">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Full name" htmlFor="c_name" required error={errors["full_name"]}><Input id="c_name" autoComplete="name" value={f.full_name} onChange={(e) => set("full_name", e.target.value)} className="h-11" /></Field>
                <Field label="Email address" htmlFor="c_email" required error={errors["email"]}><Input id="c_email" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} className="h-11" /></Field>
                <Field label="Type of enquiry" htmlFor="c_type" required error={errors["enquiry_type"]}><SelectField id="c_type" value={f.enquiry_type} onChange={(v) => set("enquiry_type", v)} options={TYPES} /></Field>
                <Field label="Subject" htmlFor="c_subject" required error={errors["subject"]}><Input id="c_subject" value={f.subject} onChange={(e) => set("subject", e.target.value)} className="h-11" /></Field>
                <Field label="Message" htmlFor="c_msg" required error={errors["message"]} className="sm:col-span-2"><Textarea id="c_msg" rows={6} value={f.message} onChange={(e) => set("message", e.target.value)} className="bg-card" /></Field>
              </div>
              <Button type="submit" variant="navy" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Send message</Button>
            </form>
          )}
        </div>
      </Section>
    </>
  );
}
