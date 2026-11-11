import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { DocumentList, DocumentUploader } from "@/components/portal/DocumentList";

export const Route = createFileRoute("/_authenticated/portal/documents")({ component: DocumentsPage });

function DocumentsPage() {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["portal", "documents", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("documents").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <PageTitle title="Documents" description="Your private files. Only you and the Bravonic team can open them." />
      <Panel title="Upload">{user && <DocumentUploader userId={user.id} />}</Panel>
      <Panel title="All documents" className="mt-6">{q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : <DocumentList docs={q.data ?? []} canDelete />}</Panel>
    </>
  );
}
