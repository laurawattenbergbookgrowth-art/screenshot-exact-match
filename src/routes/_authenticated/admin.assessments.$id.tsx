import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { SelectField } from "@/components/site/form";
import { Notice } from "@/components/site/blocks";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { DocumentList } from "@/components/portal/DocumentList";
import { RESULT_LABELS, type ResultStatus } from "@/lib/visibility";
import { formatDate, humanize } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/assessments/$id")({ component: AdminAssessment });

type ResultRow = { id?: string; requirement: string; material: string; status: ResultStatus; explanation: string; next_step: string; sort_order: number };
const RESULT_OPTIONS = (Object.keys(RESULT_LABELS) as ResultStatus[]).map((k) => ({ value: k, label: RESULT_LABELS[k] }));

function AdminAssessment() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ["admin", "assessment", id];
  const q = useQuery({
    queryKey: key,
    queryFn: async () => {
      const [a, results, docs, notes] = await Promise.all([
        supabase.from("assessment_requests").select("*").eq("id", id).maybeSingle(),
        supabase.from("assessment_results").select("*").eq("assessment_id", id).order("sort_order"),
        supabase.from("documents").select("*").eq("assessment_id", id).order("created_at"),
        supabase.from("assessment_review_notes").select("*").eq("assessment_id", id).order("created_at", { ascending: false }),
      ]);
      if (a.error) throw a.error;
      return { a: a.data, results: results.data ?? [], docs: docs.data ?? [], notes: notes.data ?? [] };
    },
  });
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState("submitted");
  const [shared, setShared] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!q.data?.a) return;
    setSummary(q.data.a.summary ?? "");
    setStatus(q.data.a.status);
    setShared(q.data.a.results_shared);
    setRows(q.data.results.map((r) => ({ id: r.id, requirement: r.requirement, material: r.material ?? "", status: r.status, explanation: r.explanation ?? "", next_step: r.next_step ?? "", sort_order: r.sort_order })));
  }, [q.data]);

  async function saveAll() {
    if (!q.data?.a) return;
    if (rows.some((r) => !r.requirement.trim())) return void toast.error("Each result needs a requirement.");
    setBusy(true);
    try {
      const existing = new Set(q.data.results.map((r) => r.id));
      const keep = new Set(rows.filter((r) => r.id).map((r) => r.id!));
      const toDelete = [...existing].filter((x) => !keep.has(x));
      if (toDelete.length) await supabase.from("assessment_results").delete().in("id", toDelete);
      for (const [i, r] of rows.entries()) {
        const payload = { assessment_id: id, requirement: r.requirement.trim(), material: r.material || null, status: r.status, explanation: r.explanation || null, next_step: r.next_step || null, sort_order: i };
        const res = r.id ? await supabase.from("assessment_results").update(payload).eq("id", r.id) : await supabase.from("assessment_results").insert(payload);
        if (res.error) throw res.error;
      }
      const { error } = await supabase.from("assessment_requests").update({
        summary: summary || null, status: status as "submitted", results_shared: shared,
        completed_at: status === "completed" ? q.data.a.completed_at ?? new Date().toISOString() : q.data.a.completed_at,
      }).eq("id", id);
      if (error) throw error;
      toast.success("Assessment saved.");
      qc.invalidateQueries({ queryKey: ["admin"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function addNote() {
    if (!note.trim()) return;
    const { error } = await supabase.from("assessment_review_notes").insert({ assessment_id: id, author_id: user?.id ?? null, note: note.trim() });
    if (error) return void toast.error("Could not save note.");
    setNote("");
    qc.invalidateQueries({ queryKey: key });
  }

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorNote />;
  const a = q.data?.a;
  if (!a) return <ErrorNote>Assessment not found.</ErrorNote>;
  const setRow = (i: number, patch: Partial<ResultRow>) => setRows((p) => p.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <>
      <PageTitle title={a.book_title} description={<>{a.full_name} · {a.email} · submitted {formatDate(a.created_at)} · <Link to="/admin/clients/$id" params={{ id: a.user_id }} className="underline">Client record</Link></>} actions={<StatusBadge status={a.status} />} />
      <div className="grid gap-6 2xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Panel title="Assessment results" actions={<Button size="sm" variant="outline" onClick={() => setRows((p) => [...p, { requirement: "", material: "", status: "not_yet_reviewed", explanation: "", next_step: "", sort_order: p.length }])}><Plus /> Add item</Button>}>
            <Notice className="mb-5">Compare the author's materials with the requirements they provided. Do not imply that an agent or publisher has reviewed or endorsed the submission.</Notice>
            {rows.length === 0 ? <Empty>No result items yet. Add one per requirement (e.g. "Query letter", "First three chapters", "One-page synopsis").</Empty> : (
              <ul className="space-y-4">
                {rows.map((r, i) => (
                  <li key={r.id ?? `new-${i}`} className="grid gap-3 border border-border p-4 md:grid-cols-2">
                    <Input aria-label="Requirement" placeholder="Requirement (from the guidelines)" value={r.requirement} onChange={(e) => setRow(i, { requirement: e.target.value })} />
                    <Input aria-label="Material" placeholder="Author's material" value={r.material} onChange={(e) => setRow(i, { material: e.target.value })} />
                    <SelectField id={`rs-${i}`} value={r.status} onChange={(v) => setRow(i, { status: v as ResultStatus })} options={RESULT_OPTIONS} />
                    <div className="flex justify-end"><Button size="sm" variant="ghost" onClick={() => setRows((p) => p.filter((_, j) => j !== i))}><Trash2 /> Remove</Button></div>
                    <Textarea aria-label="Explanation" placeholder="Explanation" rows={3} value={r.explanation} onChange={(e) => setRow(i, { explanation: e.target.value })} className="md:col-span-2" />
                    <Input aria-label="Recommended next step" placeholder="Recommended next step" value={r.next_step} onChange={(e) => setRow(i, { next_step: e.target.value })} className="md:col-span-2" />
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 grid gap-4 border-t border-border pt-5 md:grid-cols-2">
              <div className="md:col-span-2"><label htmlFor="sum" className="text-sm font-semibold text-navy">Overall summary (shared with author)</label><Textarea id="sum" rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-1.5" /></div>
              <div><label className="text-sm font-semibold text-navy" htmlFor="ast">Assessment status</label><div className="mt-1.5"><SelectField id="ast" value={status} onChange={setStatus} options={["submitted", "in_review", "completed", "closed"].map((v) => ({ value: v, label: humanize(v) }))} /></div></div>
              <label className="flex items-center gap-3 pt-6 text-sm"><Switch checked={shared} onCheckedChange={setShared} /> Share results with the author</label>
            </div>
            <Button variant="navy" className="mt-5" onClick={saveAll} disabled={busy}><Save /> Save assessment</Button>
          </Panel>
          <Panel title="Uploaded documents"><DocumentList docs={q.data!.docs} /></Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Request details">
            <dl className="space-y-3 text-sm">
              {[["Country", a.country], ["Website", a.website], ["Genre", a.genre], ["Category", a.category], ["Word count", a.word_count?.toLocaleString()], ["Manuscript", humanize(a.manuscript_status)], ["Publishing goal", a.publishing_goal], ["Agent / publisher", a.target_name], ["Company", a.target_company], ["Target website", a.target_website]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="break-words">{v}</dd></div>
              ))}
              {a.guidelines_url && <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Guidelines</dt><dd><a href={a.guidelines_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">Open <ExternalLink className="size-3" /></a></dd></div>}
              {a.book_description && <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Description</dt><dd className="whitespace-pre-line">{a.book_description}</dd></div>}
            </dl>
          </Panel>
          <Panel title="Internal review notes">
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Private note (never shown to the author)" aria-label="Review note" />
            <Button size="sm" variant="outline" className="mt-2" onClick={addNote}>Add note</Button>
            <ul className="mt-4 space-y-3">{q.data!.notes.map((n) => <li key={n.id} className="border-l-2 border-gold/60 pl-3 text-sm"><p className="whitespace-pre-line">{n.note}</p><p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">{formatDate(n.created_at)}</p></li>)}</ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
