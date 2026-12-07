import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { Notice } from "@/components/site/blocks";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/portal/billing")({ component: BillingPage });

export function money(amount: number | null, currency: string) {
  if (amount == null) return "Not provided";
  try { return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(amount); } catch { return `${currency} ${amount}`; }
}

function BillingPage() {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["portal", "billing", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("billing_documents").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <PageTitle title="Quotes & Invoices" description="Quotations and invoices for paid Bravonic services." />
      <Notice className="mb-6">To accept a quotation or ask about payment, send us a message from the Messages page. Online card payment is not yet enabled.</Notice>
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>No quotations or invoices yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground"><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Reference</th><th className="py-2 pr-3">Title</th><th className="py-2 pr-3">Amount</th><th className="py-2 pr-3">Date</th><th className="py-2">Status</th></tr></thead>
              <tbody className="divide-y divide-border">
                {q.data.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-3 capitalize">{b.kind}</td><td className="py-3 pr-3">{b.reference ?? "Not provided"}</td>
                    <td className="py-3 pr-3"><p className="font-semibold text-navy">{b.title}</p>{b.description && <p className="text-xs text-muted-foreground">{b.description}</p>}</td>
                    <td className="py-3 pr-3 font-semibold">{money(b.amount, b.currency)}</td><td className="py-3 pr-3">{formatDate(b.created_at)}</td><td className="py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
