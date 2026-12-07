/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ImagePlus, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, SelectField } from "@/components/site/form";
import { Empty, ErrorNote, Loading, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { uploadSiteMedia } from "@/lib/storage";

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "markdown" | "number" | "boolean" | "select" | "image" | "url" | "links" | "datetime";
  options?: (string | { value: string; label: string })[];
  required?: boolean;
  hint?: string;
  full?: boolean;
};

export type CrudConfig = {
  table: string;
  title: string;
  singular: string;
  description?: string;
  fields: FieldDef[];
  listColumns: { name: string; label: string; badge?: boolean; bool?: boolean }[];
  orderBy?: { column: string; ascending?: boolean };
  defaults?: Record<string, unknown>;
  searchFields?: string[];
  idField?: string;
  allowCreate?: boolean;
  mediaFolder?: string;
};

const db = supabase as unknown as { from: (t: string) => any };

function toForm(cfg: CrudConfig, row: Record<string, any> | null) {
  const out: Record<string, any> = {};
  for (const f of cfg.fields) {
    const v = row ? row[f.name] : cfg.defaults?.[f.name];
    if (f.type === "boolean") out[f.name] = Boolean(v);
    else if (f.type === "links") out[f.name] = Array.isArray(v) ? v : [];
    else if (f.type === "datetime") out[f.name] = v ? String(v).slice(0, 16) : "";
    else out[f.name] = v == null ? "" : String(v);
  }
  return out;
}

function fromForm(cfg: CrudConfig, form: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const f of cfg.fields) {
    const v = form[f.name];
    if (f.type === "boolean" || f.type === "links") out[f.name] = v;
    else if (f.type === "number") out[f.name] = v === "" ? null : Number(v);
    else if (f.type === "datetime") out[f.name] = v ? new Date(v).toISOString() : null;
    else out[f.name] = typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v;
  }
  return out;
}

export function CrudManager({ cfg }: { cfg: CrudConfig }) {
  const qc = useQueryClient();
  const idField = cfg.idField ?? "id";
  const [editing, setEditing] = useState<{ row: Record<string, any> | null; form: Record<string, any> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [term, setTerm] = useState("");
  const key = ["admin", "crud", cfg.table];
  const q = useQuery({
    queryKey: key,
    queryFn: async () => {
      let query = db.from(cfg.table).select("*");
      if (cfg.orderBy) query = query.order(cfg.orderBy.column, { ascending: cfg.orderBy.ascending ?? true });
      const { data, error } = await query;
      if (error) throw error;
      return data as Record<string, any>[];
    },
  });
  const rows = useMemo(() => {
    const t = term.trim().toLowerCase();
    if (!t || !q.data) return q.data ?? [];
    const fields = cfg.searchFields ?? cfg.listColumns.map((c) => c.name);
    return q.data.filter((r) => fields.some((f) => String(r[f] ?? "").toLowerCase().includes(t)));
  }, [q.data, term, cfg]);

  async function save() {
    if (!editing) return;
    for (const f of cfg.fields) {
      if (f.required && (editing.form[f.name] === "" || editing.form[f.name] == null)) return void toast.error(`${f.label} is required.`);
      if (f.type === "url" && editing.form[f.name] && !/^https?:\/\//.test(editing.form[f.name])) return void toast.error(`${f.label} must start with https://`);
    }
    setBusy(true);
    const payload = fromForm(cfg, editing.form);
    const res = editing.row
      ? await db.from(cfg.table).update(payload).eq(idField, editing.row[idField])
      : await db.from(cfg.table).insert(payload);
    setBusy(false);
    if (res.error) return void toast.error(res.error.message ?? "Could not save.");
    toast.success(`${cfg.singular} saved.`);
    setEditing(null);
    qc.invalidateQueries({ queryKey: key });
  }

  async function remove(row: Record<string, any>) {
    if (!confirm(`Delete this ${cfg.singular.toLowerCase()}? This cannot be undone.`)) return;
    const { error } = await db.from(cfg.table).delete().eq(idField, row[idField]);
    if (error) return void toast.error(error.message ?? "Could not delete.");
    toast.success("Deleted.");
    qc.invalidateQueries({ queryKey: key });
  }

  async function onImage(name: string, file: File | undefined) {
    if (!file || !editing) return;
    if (!file.type.startsWith("image/")) return void toast.error("Please choose an image file.");
    setUploading(name);
    try {
      const url = await uploadSiteMedia(file, cfg.mediaFolder ?? cfg.table);
      setEditing((e) => (e ? { ...e, form: { ...e.form, [name]: url } } : e));
    } catch {
      toast.error("Image upload failed.");
    } finally {
      setUploading(null);
    }
  }

  const setVal = (name: string, v: unknown) => setEditing((e) => (e ? { ...e, form: { ...e.form, [name]: v } } : e));

  return (
    <>
      <Panel
        title={`${rows.length} ${rows.length === 1 ? cfg.singular.toLowerCase() : "records"}`}
        actions={
          <div className="flex items-center gap-2">
            <div className="relative"><Search className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" /><Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search" aria-label="Search" className="h-8 w-44 pl-7 text-xs" /></div>
            {cfg.allowCreate !== false && <Button size="sm" variant="gold" onClick={() => setEditing({ row: null, form: toForm(cfg, null) })}><Plus /> Add {cfg.singular.toLowerCase()}</Button>}
          </div>
        }
      >
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : rows.length === 0 ? <Empty>No records yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-[0.68rem] uppercase tracking-wider text-muted-foreground">{cfg.listColumns.map((c) => <th key={c.name} className="py-2 pr-4 font-semibold">{c.label}</th>)}<th className="py-2" /></tr></thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={String(r[idField])} className="hover:bg-ivory">
                    {cfg.listColumns.map((c) => (
                      <td key={c.name} className="max-w-xs truncate py-3 pr-4">
                        {c.badge ? <StatusBadge status={String(r[c.name] ?? "")} /> : c.bool ? (r[c.name] ? "Yes" : "No") : String(r[c.name] ?? "Not provided")}
                      </td>
                    ))}
                    <td className="whitespace-nowrap py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => setEditing({ row: r, form: toForm(cfg, r) })}><Pencil /> Edit</Button>
                      <Button size="sm" variant="ghost" aria-label="Delete" onClick={() => remove(r)}><Trash2 /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader><DialogTitle className="font-display text-3xl text-navy">{editing?.row ? `Edit ${cfg.singular.toLowerCase()}` : `Add ${cfg.singular.toLowerCase()}`}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              {cfg.fields.map((f) => {
                const id = `f_${f.name}`;
                const v = editing.form[f.name];
                const full = f.full || ["textarea", "markdown", "links", "image"].includes(f.type);
                return (
                  <Field key={f.name} label={f.label} htmlFor={id} required={f.required} hint={f.hint} className={full ? "sm:col-span-2" : undefined}>
                    {f.type === "textarea" || f.type === "markdown" ? (
                      <Textarea id={id} rows={f.type === "markdown" ? 14 : 4} value={v} onChange={(e) => setVal(f.name, e.target.value)} className={f.type === "markdown" ? "font-mono text-xs" : undefined} />
                    ) : f.type === "boolean" ? (
                      <div className="flex h-9 items-center"><Switch id={id} checked={Boolean(v)} onCheckedChange={(c) => setVal(f.name, c)} /></div>
                    ) : f.type === "select" ? (
                      <SelectField id={id} value={v} onChange={(x) => setVal(f.name, x)} options={f.options ?? []} />
                    ) : f.type === "image" ? (
                      <div className="flex items-center gap-4">
                        {v ? <img src={v} alt="" className="h-20 w-20 border border-border object-cover" /> : <div className="flex h-20 w-20 items-center justify-center border border-dashed border-border text-muted-foreground"><ImagePlus className="size-5" /></div>}
                        <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-sm border border-input px-3 text-xs font-semibold hover:bg-accent">
                          {uploading === f.name ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />} Upload image
                          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { onImage(f.name, e.target.files?.[0]); e.target.value = ""; }} />
                        </label>
                        {v && <Button size="sm" variant="ghost" onClick={() => setVal(f.name, "")}>Remove</Button>}
                      </div>
                    ) : f.type === "links" ? (
                      <LinksEditor value={v} onChange={(x) => setVal(f.name, x)} />
                    ) : (
                      <Input id={id} type={f.type === "number" ? "number" : f.type === "datetime" ? "datetime-local" : "text"} value={v} onChange={(e) => setVal(f.name, e.target.value)} placeholder={f.type === "url" ? "https://" : undefined} />
                    )}
                  </Field>
                );
              })}
              <div className="flex gap-2 sm:col-span-2">
                <Button variant="navy" onClick={save} disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save</Button>
                <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function LinksEditor({ value, onChange }: { value: { label: string; url: string }[]; onChange: (v: { label: string; url: string }[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((l, i) => (
        <div key={i} className="flex gap-2">
          <Input value={l.label} placeholder="Label" onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
          <Input value={l.url} placeholder="https://" onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
          <Button size="icon" variant="ghost" aria-label="Remove link" onClick={() => onChange(value.filter((_, j) => j !== i))}><X /></Button>
        </div>
      ))}
      <Button size="sm" variant="outline" onClick={() => onChange([...value, { label: "", url: "" }])}><Plus /> Add link</Button>
    </div>
  );
}
