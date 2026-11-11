import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/site/form";
import { DOC_TYPES, docTypeLabel, formatDate } from "@/lib/site";
import { deleteAuthorDocument, openPrivateDocument, uploadAuthorDocument } from "@/lib/storage";
import { Empty } from "./ui";

export type DocRow = { id: string; doc_type: string; file_name: string; storage_path: string; size_bytes: number | null; created_at: string };

export function DocumentList({ docs, canDelete }: { docs: DocRow[]; canDelete?: boolean }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  if (!docs.length) return <Empty>No documents uploaded.</Empty>;
  return (
    <ul className="divide-y divide-border">
      {docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy">{d.file_name}</p>
            <p className="text-xs text-muted-foreground">{docTypeLabel(d.doc_type)} · {formatDate(d.created_at)}{d.size_bytes ? ` · ${(d.size_bytes / 1024 / 1024).toFixed(2)} MB` : ""}</p>
          </div>
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={() => openPrivateDocument(d.storage_path).catch(() => toast.error("Could not open this document."))}><Download /> Open</Button>
            {canDelete && (
              <Button size="sm" variant="ghost" aria-label={`Delete ${d.file_name}`} disabled={busy === d.id} onClick={async () => {
                if (!confirm(`Delete ${d.file_name}?`)) return;
                setBusy(d.id);
                try { await deleteAuthorDocument(d.id, d.storage_path); toast.success("Document deleted."); qc.invalidateQueries({ queryKey: ["portal"] }); }
                catch { toast.error("Could not delete this document."); }
                finally { setBusy(null); }
              }}><Trash2 /></Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DocumentUploader({ userId, assessmentId }: { userId: string; assessmentId?: string | null }) {
  const qc = useQueryClient();
  const [type, setType] = useState("full_manuscript");
  const [busy, setBusy] = useState(false);
  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    let ok = 0;
    for (const f of Array.from(list)) {
      if (f.size > 25 * 1024 * 1024) { toast.error(`${f.name} is larger than 25 MB.`); continue; }
      try { await uploadAuthorDocument(userId, f, type, assessmentId); ok++; } catch { toast.error(`Could not upload ${f.name}.`); }
    }
    setBusy(false);
    if (ok) { toast.success(`${ok} file(s) uploaded.`); qc.invalidateQueries({ queryKey: ["portal"] }); }
  }
  return (
    <div className="flex flex-wrap items-end gap-3 border border-dashed border-input bg-ivory p-4">
      <div className="w-56"><SelectField id="doc-type" value={type} onChange={setType} options={DOC_TYPES} /></div>
      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-sm bg-navy px-4 text-sm font-semibold text-navy-foreground hover:bg-navy-deep">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload files
        <input type="file" multiple className="sr-only" accept=".pdf,.doc,.docx,.txt,.rtf,.odt" disabled={busy} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
      </label>
      <p className="text-xs text-muted-foreground">Private · PDF, Word or text · up to 25 MB each</p>
    </div>
  );
}
