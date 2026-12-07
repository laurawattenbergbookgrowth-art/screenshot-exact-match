import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SelectField } from "@/components/site/form";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { formatDate } from "@/lib/site";

type Bill = { id: string; kind: string; reference: string | null; title: string; amount: number | null; currency: string; status: string; created_at: string };
export const BILL_STATUSES = ["draft", "sent", "accepted", "paid", "cancelled"];

export function BillingRows({ bills }: { bills: Bill[] }) {
  const qc = useQueryClient();
  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("billing_documents").update({ status }).eq("id", id);
    if (error) return void toast.error("Could not update status.");
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  if (!bills.length) return <p className="text-sm text-muted-foreground">No quotes or invoices.</p>;
  return (
    <ul className="divide-y divide-border">
      {bills.map((b) => (
        <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
          <div><p className="font-semibold text-navy"><span className="capitalize">{b.kind}</span> {b.reference ? `#${b.reference}` : ""} · {b.title}</p><p className="text-xs text-muted-foreground">{b.amount != null ? `${b.currency} ${b.amount}` : "Not provided"} · {formatDate(b.created_at)}</p></div>
          <div className="flex items-center gap-2"><StatusBadge status={b.status} /><div className="w-32"><SelectField id={`bs-${b.id}`} value={b.status} onChange={(v) => setStatus(b.id, v)} options={BILL_STATUSES} /></div></div>
        </li>
      ))}
    </ul>
  );
}

export function NewBillingForm({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ kind: "quote", reference: "", title: "", amount: "", currency: "USD", description: "", status: "sent", due_date: "" });
  async function create() {
    const amount = Number(f.amount);
    if (!f.title.trim() || !(amount > 0)) return void toast.error("Enter a title and an amount greater than zero.");
    const { error } = await supabase.from("billing_documents").insert({ user_id: userId, kind: f.kind, reference: f.reference || null, title: f.title.trim(), amount, currency: f.currency, description: f.description || null, status: f.status, due_date: f.due_date || null });
    if (error) return void toast.error("Could not create document.");
    toast.success(f.status === "draft" ? "Draft saved (not visible to client)." : "Sent to the client's portal.");
    setF({ ...f, reference: "", title: "", amount: "", description: "" });
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <SelectField id="nb-kind" value={f.kind} onChange={(v) => setF({ ...f, kind: v })} options={[{ value: "quote", label: "Quotation" }, { value: "invoice", label: "Invoice" }]} />
      <Input aria-label="Reference" placeholder="Reference (optional)" value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} />
      <Input aria-label="Title" placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="sm:col-span-2" />
      <Input aria-label="Amount" type="number" min="0" step="0.01" placeholder="Amount" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
      <SelectField id="nb-cur" value={f.currency} onChange={(v) => setF({ ...f, currency: v })} options={["USD", "GBP", "EUR", "NGN", "CAD", "AUD"]} />
      <Input aria-label="Due date" type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} />
      <SelectField id="nb-st" value={f.status} onChange={(v) => setF({ ...f, status: v })} options={[{ value: "draft", label: "Save as draft" }, { value: "sent", label: "Send to client" }]} />
      <Textarea aria-label="Description" rows={2} placeholder="Description / scope" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="sm:col-span-2" />
      <Button size="sm" variant="gold" onClick={create} className="justify-self-start">Create</Button>
    </div>
  );
}
