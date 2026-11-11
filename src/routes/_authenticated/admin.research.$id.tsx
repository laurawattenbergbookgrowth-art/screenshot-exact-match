import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Save, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SelectField } from "@/components/site/form";
import { ErrorNote, Loading, PageTitle, Panel, Empty } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { formatDate, humanize } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/research/$id")({ component: ResearchDetail });

type Agent = { id?: string; agent_name: string; agency: string; website_url: string; guidelines_url: string; fit_notes: string };

function ResearchDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin", "research", id],
    queryFn: async () => {
      const [r, agents, bills] = await Promise.all([
        supabase.from("research_requests").select("*").eq("id", id).maybeSingle(),
        supabase.from("research_agents").select("*").eq("research_request_id", id).order("sort_order"),
        supabase.from("billing_documents").select("*").eq("related_research_id", id).order("created_at"),
      ]);
      if (r.error) throw r.error;
      return { r: r.data, agents: agents.data ?? [], bills: bills.data ?? [] };
    },
  });
  const [status, setStatus] = useState("requested");
  const [deliverable, setDeliverable] = useState("");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [quote, setQuote] = useState({ title: "", amount: "", currency: "USD", description: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!q.data?.r) return;
    setStatus(q.data.r.status);
    setDeliverable(q.data.r.deliverable_summary ?? "");
    setAgents(q.data.agents.map((a) => ({ id: a.id, agent_name: a.agent_name, agency: a.agency ?? "", website_url: a.website_url ?? "", guidelines_url: a.guidelines_url ?? "", fit_notes: a.fit_notes ?? "" })));
    setQuote((p) => ({ ...p, title: p.title || `Literary-agent research — ${q.data!.r!.book_title}` }));
  }, [q.data]);

  async function save() {
    if (!q.data?.r) return;
    if (agents.some((a) => !a.agent_name.trim())) return void toast.error("Each agent needs a name.");
    setBusy(true);
    try {
      const existing = q.data.agents.map((a) => a.id);
      const keep = new Set(agents.filter((a) => a.id).map((a) => a.id));
      const del = existing.filter((x) => !keep.has(x));
      if (del.length) await supabase.from("research_agents").delete().in("id", del);
      for (const [i, a] of agents.entries()) {
        const payload = { research_request_id: id, agent_name: a.agent_name.trim(), agency: a.agency || null, website_url: a.website_url || null, guidelines_url: a.guidelines_url || null, fit_notes: a.fit_notes || null, sort_order: i };
        const res = a.id ? await supabase.from("research_agents").update(payload).eq("id", a.id) : await supabase.from("research_agents").insert(payload);
        if (res.error) throw res.error;
      }
      const { error } = await supabase.from("research_requests").update({ status: status as "requested", deliverable_summary: deliverable || null }).eq("id", id);
      if (error) throw error;
      toast.success("Research saved.");
      qc.invalidateQueries({ queryKey: ["admin"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function sendQuote() {
    if (!q.data?.r) return;
    const amount = Number(quote.amount);
    if (!quote.title.trim() || !amount || amount <= 0) return void toast.error("Enter a title and an amount greater than zero.");
    const { error } = await supabase.from("billing_documents").insert({ user_id: q.data.r.user_id, kind: "quote", title: quote.title.trim(), description: quote.description || null, amount, currency: quote.currency, status: "sent", related_research_id: id });
    if (error) return void toast.error("Could not create quotation.");
    if (status === "requested") await supabase.from("research_requests").update({ status: "quoted" }).eq("id", id);
    toast.success("Quotation sent to the client's portal.");
    setQuote({ title: "", amount: "", currency: quote.currency, description: "" });
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorNote />;
  const r = q.data?.r;
  if (!r) return <ErrorNote>Request not found.</ErrorNote>;
  const setA = (i: number, p: Partial<Agent>) => setAgents((x) => x.map((a, j) => (j === i ? { ...a, ...p } : a)));
  return (
    <>
      <PageTitle title={r.book_title} description={<>Requested {formatDate(r.created_at)} · <Link to="/admin/clients/$id" params={{ id: r.user_id }} className="underline">Client record</Link></>} actions={<StatusBadge status={r.status} />} />
      <div className="grid gap-6 2xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Panel title="Potential agents (deliverable)" actions={<Button size="sm" variant="outline" onClick={() => setAgents((p) => [...p, { agent_name: "", agency: "", website_url: "", guidelines_url: "", fit_notes: "" }])}><Plus /> Add agent</Button>}>
            <p className="mb-4 text-xs text-muted-foreground">The client sees this list once the status is Delivered. Use only information from official, public sources.</p>
            {agents.length === 0 ? <Empty>No agents added yet.</Empty> : (
              <ul className="space-y-4">
                {agents.map((a, i) => (
                  <li key={a.id ?? `n${i}`} className="grid gap-3 border border-border p-4 md:grid-cols-2">
                    <Input aria-label="Agent name" placeholder="Agent name" value={a.agent_name} onChange={(e) => setA(i, { agent_name: e.target.value })} />
                    <Input aria-label="Agency" placeholder="Agency" value={a.agency} onChange={(e) => setA(i, { agency: e.target.value })} />
                    <Input aria-label="Website" placeholder="Official website https://" value={a.website_url} onChange={(e) => setA(i, { website_url: e.target.value })} />
                    <Input aria-label="Guidelines" placeholder="Submission guidelines https://" value={a.guidelines_url} onChange={(e) => setA(i, { guidelines_url: e.target.value })} />
                    <Textarea aria-label="Fit notes" placeholder="Why this agent may suit the book" rows={2} value={a.fit_notes} onChange={(e) => setA(i, { fit_notes: e.target.value })} className="md:col-span-2" />
                    <div className="md:col-span-2"><Button size="sm" variant="ghost" onClick={() => setAgents((p) => p.filter((_, j) => j !== i))}><Trash2 /> Remove</Button></div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 grid gap-4 border-t border-border pt-5 md:grid-cols-2">
              <div className="md:col-span-2"><label htmlFor="del" className="text-sm font-semibold text-navy">Deliverable summary (shared with client)</label><Textarea id="del" rows={4} value={deliverable} onChange={(e) => setDeliverable(e.target.value)} className="mt-1.5" /></div>
              <div><label htmlFor="rst" className="text-sm font-semibold text-navy">Project status</label><div className="mt-1.5"><SelectField id="rst" value={status} onChange={setStatus} options={["requested", "quoted", "in_progress", "delivered", "closed"].map((v) => ({ value: v, label: humanize(v) }))} /></div></div>
            </div>
            <Button variant="navy" className="mt-5" onClick={save} disabled={busy}><Save /> Save research</Button>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Request & scope">
            <dl className="space-y-3 text-sm">
              {[["Genre", r.genre], ["Category", r.category], ["Audience", r.target_audience], ["Word count", r.word_count?.toLocaleString()], ["Comparable titles", r.comparable_titles], ["Research scope", r.scope], ["Notes", r.notes]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="whitespace-pre-line">{v}</dd></div>
              ))}
            </dl>
          </Panel>
          <Panel title="Quotes & invoices">
            {q.data!.bills.length > 0 && <ul className="mb-4 space-y-2 text-sm">{q.data!.bills.map((b) => <li key={b.id} className="flex justify-between gap-2"><span className="capitalize">{b.kind} · {b.title}</span><StatusBadge status={b.status} /></li>)}</ul>}
            <div className="space-y-2">
              <Input aria-label="Quote title" placeholder="Quotation title" value={quote.title} onChange={(e) => setQuote({ ...quote, title: e.target.value })} />
              <div className="flex gap-2">
                <Input aria-label="Amount" type="number" min="0" step="0.01" placeholder="Amount" value={quote.amount} onChange={(e) => setQuote({ ...quote, amount: e.target.value })} />
                <div className="w-28"><SelectField id="cur" value={quote.currency} onChange={(v) => setQuote({ ...quote, currency: v })} options={["USD", "GBP", "EUR", "NGN", "CAD", "AUD"]} /></div>
              </div>
              <Textarea aria-label="Quote description" rows={2} placeholder="Scope included" value={quote.description} onChange={(e) => setQuote({ ...quote, description: e.target.value })} />
              <Button size="sm" variant="gold" onClick={sendQuote}>Send quotation</Button>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
