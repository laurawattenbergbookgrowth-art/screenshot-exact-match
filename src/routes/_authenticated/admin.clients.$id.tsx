import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SelectField } from "@/components/site/form";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { DocumentList } from "@/components/portal/DocumentList";
import { MessageThread } from "@/components/portal/MessageThread";
import { BillingRows, NewBillingForm } from "@/components/admin/BillingEditor";
import { formatDate, humanize } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/clients/$id")({ component: ClientDetail });

function ClientDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [reply, setReply] = useState("");
  const [clientStatus, setClientStatus] = useState("active");
  const q = useQuery({
    queryKey: ["admin", "client", id],
    queryFn: async () => {
      const [p, books, assessments, research, intros, docs, msgs, bills] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", id).maybeSingle(),
        supabase.from("books").select("*").eq("user_id", id).order("created_at", { ascending: false }),
        supabase.from("assessment_requests").select("id, book_title, status, created_at").eq("user_id", id).order("created_at", { ascending: false }),
        supabase.from("research_requests").select("id, book_title, status, created_at").eq("user_id", id).order("created_at", { ascending: false }),
        supabase.from("specialist_requests").select("id, service, status, created_at").eq("user_id", id).order("created_at", { ascending: false }),
        supabase.from("documents").select("*").eq("user_id", id).order("created_at", { ascending: false }),
        supabase.from("messages").select("*").eq("client_id", id).order("created_at"),
        supabase.from("billing_documents").select("*").eq("user_id", id).order("created_at", { ascending: false }),
      ]);
      if (p.error) throw p.error;
      return { p: p.data, books: books.data ?? [], assessments: assessments.data ?? [], research: research.data ?? [], intros: intros.data ?? [], docs: docs.data ?? [], msgs: msgs.data ?? [], bills: bills.data ?? [] };
    },
  });
  useEffect(() => { if (q.data?.p) setClientStatus(q.data.p.client_status); }, [q.data]);
  async function updateStatus(v: string) {
    setClientStatus(v);
    const { error } = await supabase.from("profiles").update({ client_status: v }).eq("id", id);
    if (error) toast.error("Could not update status."); else toast.success("Client status updated.");
  }
  async function send() {
    if (!user || reply.trim().length < 2) return;
    const { error } = await supabase.from("messages").insert({ client_id: id, sender_id: user.id, from_admin: true, body: reply.trim() });
    if (error) return void toast.error("Message not sent.");
    setReply("");
    qc.invalidateQueries({ queryKey: ["admin", "client", id] });
  }
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorNote />;
  const d = q.data!;
  if (!d.p) return <ErrorNote>Client not found.</ErrorNote>;
  return (
    <>
      <PageTitle title={d.p.full_name || d.p.email || "Client"} description={`${d.p.email ?? ""} · registered ${formatDate(d.p.created_at)}`} actions={<div className="w-40"><SelectField id="cs" value={clientStatus} onChange={updateStatus} options={["active", "prospect", "on_hold", "completed", "inactive"].map((v) => ({ value: v, label: humanize(v) }))} /></div>} />
      <div className="grid gap-6 2xl:grid-cols-2">
        <Panel title="Profile">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[["Country", d.p.country], ["Website", d.p.website], ["Bio", d.p.bio]].map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="whitespace-pre-line">{v || "Not provided"}</dd></div>)}
          </dl>
        </Panel>
        <Panel title="Books">
          {d.books.length === 0 ? <Empty>No books.</Empty> : <ul className="divide-y divide-border text-sm">{d.books.map((b) => <li key={b.id} className="py-2"><span className="font-semibold text-navy">{b.title}</span> · {[b.genre, b.category, b.word_count ? `${b.word_count.toLocaleString()} words` : null].filter(Boolean).join(" · ")}</li>)}</ul>}
        </Panel>
        <Panel title="Requests">
          <ul className="divide-y divide-border text-sm">
            {d.assessments.map((a) => <li key={a.id} className="flex justify-between gap-2 py-2"><Link to="/admin/assessments/$id" params={{ id: a.id }} className="text-navy underline">Assessment · {a.book_title}</Link><StatusBadge status={a.status} /></li>)}
            {d.research.map((r) => <li key={r.id} className="flex justify-between gap-2 py-2"><Link to="/admin/research/$id" params={{ id: r.id }} className="text-navy underline">Research · {r.book_title}</Link><StatusBadge status={r.status} /></li>)}
            {d.intros.map((s) => <li key={s.id} className="flex justify-between gap-2 py-2"><Link to="/admin/specialists" className="text-navy underline">Introduction · {s.service}</Link><StatusBadge status={s.status} /></li>)}
            {d.assessments.length + d.research.length + d.intros.length === 0 && <li className="py-2 text-muted-foreground">No requests.</li>}
          </ul>
        </Panel>
        <Panel title="Documents"><DocumentList docs={d.docs} /></Panel>
        <Panel title="Messages" className="2xl:col-span-2">
          {d.msgs.length === 0 ? <Empty>No messages yet.</Empty> : <MessageThread messages={d.msgs} viewer="admin" />}
          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            <Textarea rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write to this client…" aria-label="Reply" />
            <Button size="sm" variant="navy" className="self-start" onClick={send}><Send /> Send message</Button>
          </div>
        </Panel>
        <Panel title="Quotes & invoices" className="2xl:col-span-2">
          <BillingRows bills={d.bills} />
          <div className="mt-5 border-t border-border pt-5"><p className="eyebrow mb-3">New quotation or invoice</p><NewBillingForm userId={id} /></div>
        </Panel>
      </div>
    </>
  );
}
