import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { BillingRows } from "@/components/admin/BillingEditor";
import { Notice } from "@/components/site/blocks";

export const Route = createFileRoute("/_authenticated/admin/billing")({ component: AdminBilling });

function AdminBilling() {
  const q = useQuery({
    queryKey: ["admin", "billing"],
    queryFn: async () => {
      const { data, error } = await supabase.from("billing_documents").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <PageTitle title="Quotes & invoices" description="All quotations and invoices. Create new ones from a client's record or a research request." />
      <Notice className="mb-6">Drafts are hidden from clients. Online payment collection is not connected — record payments by updating the status.</Notice>
      <Panel>{q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : <BillingRows bills={q.data ?? []} />}</Panel>
    </>
  );
}
