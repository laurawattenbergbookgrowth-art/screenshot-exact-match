import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, SelectField } from "@/components/site/form";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { CATEGORIES, GENRES, MANUSCRIPT_STATUS, humanize } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/portal/books")({ component: BooksPage });

type Book = { id?: string; title: string; genre: string; category: string; word_count: string; manuscript_status: string; description: string; publishing_goal: string };
const blank: Book = { title: "", genre: "", category: "", word_count: "", manuscript_status: "", description: "", publishing_goal: "" };

function BooksPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Book | null>(null);
  const [busy, setBusy] = useState(false);
  const q = useQuery({
    queryKey: ["portal", "books", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("books").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  async function save() {
    if (!editing || !user) return;
    if (!editing.title.trim()) return void toast.error("Please enter a title.");
    setBusy(true);
    const row = { user_id: user.id, title: editing.title.trim(), genre: editing.genre || null, category: editing.category || null, word_count: editing.word_count ? Number(editing.word_count) : null, manuscript_status: editing.manuscript_status || null, description: editing.description || null, publishing_goal: editing.publishing_goal || null };
    const { error } = editing.id ? await supabase.from("books").update(row).eq("id", editing.id) : await supabase.from("books").insert(row);
    setBusy(false);
    if (error) return void toast.error("Could not save this book.");
    toast.success("Book saved.");
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["portal", "books"] });
  }
  async function remove(id: string) {
    if (!confirm("Delete this book record?")) return;
    const { error } = await supabase.from("books").delete().eq("id", id);
    if (error) return void toast.error("Could not delete this book.");
    qc.invalidateQueries({ queryKey: ["portal", "books"] });
  }
  const set = (k: keyof Book, v: string) => setEditing((p) => (p ? { ...p, [k]: v } : p));
  return (
    <>
      <PageTitle title="My Books" description="Keep your book details up to date for future requests." actions={<Button variant="gold" onClick={() => setEditing({ ...blank })}><Plus /> Add book</Button>} />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>No books added yet.</Empty> : (
          <ul className="divide-y divide-border">
            {q.data.map((b) => (
              <li key={b.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div>
                  <p className="font-display text-2xl text-navy">{b.title}</p>
                  <p className="text-xs text-muted-foreground">{[b.genre, b.category, b.word_count ? `${b.word_count.toLocaleString()} words` : null, humanize(b.manuscript_status)].filter(Boolean).join(" · ")}</p>
                  {b.description && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{b.description}</p>}
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => setEditing({ id: b.id, title: b.title, genre: b.genre ?? "", category: b.category ?? "", word_count: b.word_count ? String(b.word_count) : "", manuscript_status: b.manuscript_status ?? "", description: b.description ?? "", publishing_goal: b.publishing_goal ?? "" })}><Pencil /> Edit</Button>
                  <Button size="sm" variant="ghost" aria-label="Delete" onClick={() => remove(b.id)}><Trash2 /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="font-display text-3xl text-navy">{editing?.id ? "Edit book" : "Add book"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" htmlFor="b_title" required className="sm:col-span-2"><Input id="b_title" value={editing.title} onChange={(e) => set("title", e.target.value)} /></Field>
              <Field label="Genre" htmlFor="b_genre"><SelectField id="b_genre" value={editing.genre} onChange={(v) => set("genre", v)} options={GENRES} /></Field>
              <Field label="Category" htmlFor="b_cat"><SelectField id="b_cat" value={editing.category} onChange={(v) => set("category", v)} options={CATEGORIES} /></Field>
              <Field label="Word count" htmlFor="b_wc"><Input id="b_wc" inputMode="numeric" value={editing.word_count} onChange={(e) => set("word_count", e.target.value.replace(/[^\d]/g, ""))} /></Field>
              <Field label="Manuscript status" htmlFor="b_ms"><SelectField id="b_ms" value={editing.manuscript_status} onChange={(v) => set("manuscript_status", v)} options={MANUSCRIPT_STATUS} /></Field>
              <Field label="Description" htmlFor="b_desc" className="sm:col-span-2"><Textarea id="b_desc" rows={4} value={editing.description} onChange={(e) => set("description", e.target.value)} /></Field>
              <Field label="Publishing goal" htmlFor="b_goal" className="sm:col-span-2"><Input id="b_goal" value={editing.publishing_goal} onChange={(e) => set("publishing_goal", e.target.value)} /></Field>
              <div className="sm:col-span-2"><Button variant="navy" onClick={save} disabled={busy}>Save book</Button></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
