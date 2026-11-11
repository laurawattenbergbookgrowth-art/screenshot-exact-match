import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Check, CheckCircle2, Loader2, Paperclip, Upload, X } from "lucide-react";
import checklistImg from "@/assets/assessment-checklist.jpg";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, SelectField, SignInPrompt } from "@/components/site/form";
import { CheckList, Notice, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { CATEGORIES, DOC_TYPES, GENRES, MANUSCRIPT_STATUS } from "@/lib/site";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/free-assessment")({
  head: () => seo("Free Submission-Readiness Assessment", "Request a free assessment comparing your manuscript, query letter, synopsis and other materials with the literary-agent or publisher requirements you provide."),
  component: AssessmentPage,
});

const STEPS = ["Author", "Book", "Agent or publisher", "Materials", "Consent"];
const MATERIAL_TYPES = DOC_TYPES.filter((d) => d.value !== "guidelines");
const MAX_FILE = 25 * 1024 * 1024;

type FormState = {
  full_name: string; email: string; country: string; website: string;
  book_title: string; genre: string; category: string; word_count: string; manuscript_status: string; book_description: string; publishing_goal: string;
  target_name: string; target_company: string; target_website: string; guidelines_url: string;
  consent: boolean;
};

const url = z.string().trim().url("Enter a full web address starting with https://").or(z.literal(""));
const stepSchemas = [
  z.object({ full_name: z.string().trim().min(2, "Please enter your full name").max(120), email: z.string().trim().email("Enter a valid email"), country: z.string().trim().min(2, "Please enter your country").max(80), website: url }),
  z.object({
    book_title: z.string().trim().min(1, "Please enter your book title").max(200),
    genre: z.string().min(1, "Please choose a genre"),
    category: z.string().min(1, "Please choose a category"),
    word_count: z.string().regex(/^\d{1,7}$/, "Enter the word count as a number"),
    manuscript_status: z.string().min(1, "Please choose an option"),
    book_description: z.string().trim().min(30, "Please write at least a couple of sentences").max(3000),
    publishing_goal: z.string().trim().min(5, "Please describe your goal").max(1000),
  }),
  z.object({ target_name: z.string().trim().min(2, "Enter the agent or publisher name").max(200), target_company: z.string().trim().max(200), target_website: url, guidelines_url: url }),
  z.object({}),
  z.object({ consent: z.literal(true, { errorMap: () => ({ message: "Please confirm your consent to continue" }) }) }),
];

function AssessmentPage() {
  const { user, loading } = useAuth();
  return (
    <>
      <PageHero eyebrow="Free · No obligation" title="Not Sure If Your Book Is Ready for Submission?" description="Compare your available materials against the specific literary-agent or publisher requirements you provide — and see exactly what needs attention." image={checklistImg} compact />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.7fr]">
          <aside className="space-y-8">
            <SectionHeading eyebrow="What you receive" title="Your Assessment" />
            <CheckList items={["Materials that meet the stated requirements", "Materials that are partially prepared", "Missing documents", "Areas that need improvement", "Recommended next steps"]} />
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <span className="bg-success-soft px-3 py-2 text-success">Meets Requirement</span>
              <span className="bg-warning-soft px-3 py-2 text-warning">Needs Improvement</span>
              <span className="bg-danger-soft px-3 py-2 text-destructive">Missing</span>
              <span className="bg-muted px-3 py-2 text-muted-foreground">Not Yet Reviewed</span>
            </div>
            <Notice>
              The assessment compares your materials with the requirements <em>you</em> provide. It is not a review, approval or
              endorsement by any literary agent or publisher, and it does not guarantee representation or publication.
            </Notice>
            <p className="text-sm text-muted-foreground">
              Your files are stored privately and are visible only to you and the Bravonic team. See our{" "}
              <Link to="/legal/$slug" params={{ slug: "confidentiality-and-file-handling" }} className="underline">file handling policy</Link>.
            </p>
          </aside>
          <div>
            {loading ? (
              <div className="flex h-64 items-center justify-center border border-border"><Loader2 className="size-6 animate-spin text-gold" /></div>
            ) : user ? (
              <AssessmentForm />
            ) : (
              <SignInPrompt title="Create a free account to begin" redirect="/free-assessment">
                A free account lets you upload your manuscript and materials privately, follow your assessment's progress and read your
                results securely in your client portal. It takes less than a minute.
              </SignInPrompt>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}

function AssessmentForm() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [guidelineFiles, setGuidelineFiles] = useState<File[]>([]);
  const [files, setFiles] = useState<Record<string, File[]>>({});
  const [f, setF] = useState<FormState>({
    full_name: "", email: user?.email ?? "", country: "", website: "",
    book_title: "", genre: "", category: "", word_count: "", manuscript_status: "", book_description: "", publishing_goal: "",
    target_name: "", target_company: "", target_website: "", guidelines_url: "", consent: false,
  });

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name, country, website").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) setF((p) => ({ ...p, full_name: p.full_name || data.full_name || "", country: p.country || data.country || "", website: p.website || data.website || "" }));
    });
  }, [user]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((p) => ({ ...p, [k]: v }));

  function validate(i: number) {
    const r = stepSchemas[i]!.safeParse(f);
    if (r.success) { setErrors({}); return true; }
    const e: Record<string, string> = {};
    r.error.issues.forEach((iss) => { e[String(iss.path[0])] = iss.message; });
    setErrors(e);
    return false;
  }

  function addFiles(type: string, list: FileList | null, guidelines = false) {
    if (!list) return;
    const arr = Array.from(list).filter((file) => {
      if (file.size > MAX_FILE) { toast.error(`${file.name} is larger than 25 MB.`); return false; }
      return true;
    });
    if (guidelines) setGuidelineFiles((p) => [...p, ...arr]);
    else setFiles((p) => ({ ...p, [type]: [...(p[type] ?? []), ...arr] }));
  }

  async function submit() {
    if (!user || !validate(4)) return;
    setBusy(true);
    try {
      const { data: book, error: bookErr } = await supabase.from("books").insert({
        user_id: user.id, title: f.book_title.trim(), genre: f.genre, category: f.category, word_count: Number(f.word_count),
        manuscript_status: f.manuscript_status, description: f.book_description.trim(), publishing_goal: f.publishing_goal.trim(),
      }).select("id").single();
      if (bookErr) throw bookErr;
      const { data: a, error } = await supabase.from("assessment_requests").insert({
        user_id: user.id, book_id: book.id, full_name: f.full_name.trim(), email: f.email.trim(), country: f.country.trim(), website: f.website || null,
        book_title: f.book_title.trim(), genre: f.genre, category: f.category, word_count: Number(f.word_count), manuscript_status: f.manuscript_status,
        book_description: f.book_description.trim(), publishing_goal: f.publishing_goal.trim(), target_name: f.target_name.trim(),
        target_company: f.target_company.trim() || null, target_website: f.target_website || null, guidelines_url: f.guidelines_url || null, consent_given: true,
      }).select("id").single();
      if (error) throw error;
      await supabase.from("profiles").update({ full_name: f.full_name.trim(), country: f.country.trim(), website: f.website || null }).eq("id", user.id);

      const uploads: { type: string; file: File }[] = [
        ...guidelineFiles.map((file) => ({ type: "guidelines", file })),
        ...Object.entries(files).flatMap(([type, list]) => list.map((file) => ({ type, file }))),
      ];
      let failed = 0;
      for (const u of uploads) {
        const safe = u.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${user.id}/${a.id}/${u.type}-${Date.now()}-${safe}`;
        const { error: upErr } = await supabase.storage.from("author-documents").upload(path, u.file, { upsert: false });
        if (upErr) { failed++; continue; }
        await supabase.from("documents").insert({ user_id: user.id, assessment_id: a.id, doc_type: u.type, file_name: u.file.name, storage_path: path, size_bytes: u.file.size });
      }
      if (failed) toast.warning(`${failed} file(s) could not be uploaded. You can add them from your portal.`);
      setDoneId(a.id);
      toast.success("Your assessment request has been submitted.");
    } catch (err) {
      console.error(err);
      toast.error("We couldn't submit your request. Please check your details and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (doneId) {
    return (
      <div className="border border-border border-t-2 border-t-gold bg-card p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-success" />
        <h3 className="mt-4 text-3xl text-navy">Request received</h3>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">Your free assessment request is in your portal. You'll be notified there when its status changes and when results are ready.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild variant="navy"><Link to="/portal/assessments/$id" params={{ id: doneId }}>View request</Link></Button>
          <Button asChild variant="outline"><Link to="/portal">Go to portal</Link></Button>
        </div>
      </div>
    );
  }

  const FileList = ({ list, onRemove }: { list: File[]; onRemove: (i: number) => void }) => (
    <ul className="mt-2 space-y-1">
      {list.map((file, i) => (
        <li key={file.name + i} className="flex items-center justify-between gap-2 bg-secondary px-3 py-1.5 text-xs">
          <span className="flex items-center gap-1.5 truncate"><Paperclip className="size-3" /> {file.name}</span>
          <button type="button" onClick={() => onRemove(i)} className="cursor-pointer text-muted-foreground hover:text-destructive" aria-label={`Remove ${file.name}`}><X className="size-3.5" /></button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="border border-border bg-card shadow-[var(--shadow-card)]">
      <ol className="grid grid-cols-5 border-b border-border">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("flex flex-col items-center gap-1.5 px-1 py-4 text-center text-[0.65rem] font-bold uppercase tracking-wider sm:text-xs", i === step ? "text-navy" : "text-muted-foreground")}>
            <span className={cn("flex size-7 items-center justify-center rounded-full border text-xs", i < step ? "border-gold bg-gold text-gold-foreground" : i === step ? "border-navy bg-navy text-navy-foreground" : "border-border")}>
              {i < step ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className="hidden sm:block">{s}</span>
          </li>
        ))}
      </ol>
      <div className="space-y-5 p-6 md:p-9">
        <p className="eyebrow">Step {step + 1} of 5</p>
        {step === 0 && (
          <>
            <h3 className="text-3xl text-navy">Author information</h3>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="full_name" required error={errors["full_name"]}><Input id="full_name" value={f.full_name} onChange={(e) => set("full_name", e.target.value)} className="h-11" /></Field>
              <Field label="Email address" htmlFor="email" required error={errors["email"]}><Input id="email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} className="h-11" /></Field>
              <Field label="Country" htmlFor="country" required error={errors["country"]}><Input id="country" value={f.country} onChange={(e) => set("country", e.target.value)} className="h-11" /></Field>
              <Field label="Website" htmlFor="website" error={errors["website"]}><Input id="website" placeholder="https://" value={f.website} onChange={(e) => set("website", e.target.value)} className="h-11" /></Field>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <h3 className="text-3xl text-navy">Book information</h3>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Book title" htmlFor="book_title" required error={errors["book_title"]} className="sm:col-span-2"><Input id="book_title" value={f.book_title} onChange={(e) => set("book_title", e.target.value)} className="h-11" /></Field>
              <Field label="Genre" htmlFor="genre" required error={errors["genre"]}><SelectField id="genre" value={f.genre} onChange={(v) => set("genre", v)} options={GENRES} /></Field>
              <Field label="Book category" htmlFor="category" required error={errors["category"]}><SelectField id="category" value={f.category} onChange={(v) => set("category", v)} options={CATEGORIES} /></Field>
              <Field label="Manuscript word count" htmlFor="word_count" required error={errors["word_count"]}><Input id="word_count" inputMode="numeric" value={f.word_count} onChange={(e) => set("word_count", e.target.value.replace(/[^\d]/g, ""))} className="h-11" /></Field>
              <Field label="Is the manuscript complete?" htmlFor="manuscript_status" required error={errors["manuscript_status"]}><SelectField id="manuscript_status" value={f.manuscript_status} onChange={(v) => set("manuscript_status", v)} options={MANUSCRIPT_STATUS} /></Field>
              <Field label="Short book description" htmlFor="book_description" required error={errors["book_description"]} className="sm:col-span-2"><Textarea id="book_description" rows={5} value={f.book_description} onChange={(e) => set("book_description", e.target.value)} className="bg-card" /></Field>
              <Field label="Publishing goal" htmlFor="publishing_goal" required error={errors["publishing_goal"]} hint="For example: find a literary agent for traditional publication." className="sm:col-span-2"><Input id="publishing_goal" value={f.publishing_goal} onChange={(e) => set("publishing_goal", e.target.value)} className="h-11" /></Field>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h3 className="text-3xl text-navy">Literary agent or publisher</h3>
            <p className="text-sm text-muted-foreground">Tell us whose requirements you would like your materials compared against.</p>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name of the agent or publisher" htmlFor="target_name" required error={errors["target_name"]}><Input id="target_name" value={f.target_name} onChange={(e) => set("target_name", e.target.value)} className="h-11" /></Field>
              <Field label="Agency or publishing company" htmlFor="target_company" error={errors["target_company"]}><Input id="target_company" value={f.target_company} onChange={(e) => set("target_company", e.target.value)} className="h-11" /></Field>
              <Field label="Official website" htmlFor="target_website" error={errors["target_website"]}><Input id="target_website" placeholder="https://" value={f.target_website} onChange={(e) => set("target_website", e.target.value)} className="h-11" /></Field>
              <Field label="Submission guidelines URL" htmlFor="guidelines_url" error={errors["guidelines_url"]}><Input id="guidelines_url" placeholder="https://" value={f.guidelines_url} onChange={(e) => set("guidelines_url", e.target.value)} className="h-11" /></Field>
              <div className="sm:col-span-2">
                <Field label="Upload submission guidelines" htmlFor="guidelines_file" hint="PDF, Word or text file, up to 25 MB.">
                  <label htmlFor="guidelines_file" className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-input bg-ivory p-5 text-sm text-muted-foreground hover:border-gold">
                    <Upload className="size-4" /> Choose file
                  </label>
                  <input id="guidelines_file" type="file" className="sr-only" accept=".pdf,.doc,.docx,.txt,.rtf,.odt" onChange={(e) => { addFiles("guidelines", e.target.files, true); e.target.value = ""; }} />
                </Field>
                <FileList list={guidelineFiles} onRemove={(i) => setGuidelineFiles((p) => p.filter((_, j) => j !== i))} />
              </div>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <h3 className="text-3xl text-navy">Available submission materials</h3>
            <p className="text-sm text-muted-foreground">Upload whatever you already have. You can submit even if some documents are not ready yet — that is exactly what the assessment helps identify.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {MATERIAL_TYPES.map((d) => (
                <div key={d.value} className="border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-navy">{d.label}</span>
                    <label htmlFor={`file-${d.value}`} className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold uppercase tracking-wider text-gold hover:underline"><Upload className="size-3.5" /> Add</label>
                    <input id={`file-${d.value}`} type="file" multiple className="sr-only" accept=".pdf,.doc,.docx,.txt,.rtf,.odt" onChange={(e) => { addFiles(d.value, e.target.files); e.target.value = ""; }} />
                  </div>
                  <FileList list={files[d.value] ?? []} onRemove={(i) => setFiles((p) => ({ ...p, [d.value]: (p[d.value] ?? []).filter((_, j) => j !== i) }))} />
                </div>
              ))}
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h3 className="text-3xl text-navy">Consent and submission</h3>
            <div className="bg-secondary p-5 text-sm leading-relaxed">
              <p><strong>Book:</strong> {f.book_title} · {f.genre} · {Number(f.word_count || 0).toLocaleString()} words</p>
              <p><strong>Compared against:</strong> {f.target_name}{f.target_company ? ` (${f.target_company})` : ""}</p>
              <p><strong>Files attached:</strong> {guidelineFiles.length + Object.values(files).reduce((n, l) => n + l.length, 0)}</p>
            </div>
            <label className="flex items-start gap-3 text-sm leading-relaxed">
              <Checkbox checked={f.consent} onCheckedChange={(v) => set("consent", v === true)} className="mt-0.5" aria-describedby="consent-err" />
              <span>
                I consent to Bravonic Coreteam storing and reviewing the information and documents I have provided for the purpose of this
                assessment, as described in the <Link to="/legal/$slug" params={{ slug: "privacy-policy" }} className="underline">Privacy Policy</Link>. I understand
                the assessment is not a literary agent's or publisher's review or endorsement, and that no outcome is guaranteed.
              </span>
            </label>
            {errors["consent"] && <p id="consent-err" className="text-xs font-medium text-destructive">{errors["consent"]}</p>}
          </>
        )}
        <div className="flex items-center justify-between border-t border-border pt-6">
          <Button type="button" variant="ghost" disabled={step === 0 || busy} onClick={() => setStep((s) => s - 1)}>Back</Button>
          {step < 4 ? (
            <Button type="button" variant="navy" onClick={() => validate(step) && setStep((s) => s + 1)}>Continue</Button>
          ) : (
            <Button type="button" variant="gold" size="lg" onClick={submit} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Submit assessment request
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
