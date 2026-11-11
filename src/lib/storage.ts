import { supabase } from "@/integrations/supabase/client";

export async function openPrivateDocument(path: string) {
  const { data, error } = await supabase.storage.from("author-documents").createSignedUrl(path, 60 * 5);
  if (error || !data) throw new Error("Could not open document");
  window.open(data.signedUrl, "_blank", "noopener,noreferrer");
}

export async function uploadAuthorDocument(userId: string, file: File, docType: string, assessmentId?: string | null) {
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${userId}/${assessmentId ?? "general"}/${docType}-${Date.now()}-${safe}`;
  const { error } = await supabase.storage.from("author-documents").upload(path, file);
  if (error) throw error;
  const { error: rowErr } = await supabase.from("documents").insert({ user_id: userId, assessment_id: assessmentId ?? null, doc_type: docType, file_name: file.name, storage_path: path, size_bytes: file.size });
  if (rowErr) throw rowErr;
}

export async function deleteAuthorDocument(id: string, path: string) {
  await supabase.storage.from("author-documents").remove([path]);
  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) throw error;
}

/** Uploads a public site image (admin only) and returns a long-lived signed URL. */
export async function uploadSiteMedia(file: File, folder: string) {
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${folder}/${Date.now()}-${safe}`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type });
  if (error) throw error;
  const { data, error: urlErr } = await supabase.storage.from("site-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (urlErr || !data) throw urlErr ?? new Error("Could not create image link");
  return data.signedUrl;
}
