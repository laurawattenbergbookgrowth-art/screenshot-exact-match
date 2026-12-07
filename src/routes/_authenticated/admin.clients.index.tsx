import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/clients/")({ component: ClientsList });

function ClientsList() {
  const [term, setTerm] = useState("");
  const q = useQuery({
    queryKey: ["admin", "clients"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const rows = useMemo(() => (q.data ?? []).filter((p) => `${p.full_name ?? ""} ${p.email ?? ""} ${p.country ?? ""}`.toLowerCase().includes(term.toLowerCase())), [q.data, term]);
  return (
    <>
      <PageTitle title="Clients" description="Registered authors and their details." actions={<Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search clients" aria-label="Search clients" className="w-60" />} />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : rows.length === 0 ? <Empty>No clients found.</Empty> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-left text-[0.68rem] uppercase tracking-wider text-muted-foreground"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Email</th><th className="py-2 pr-3">Country</th><th className="py-2 pr-3">Registered</th><th className="py-2">Status</th></tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-ivory">
                  <td className="py-3 pr-3"><Link to="/admin/clients/$id" params={{ id: p.id }} className="font-semibold text-navy hover:underline">{p.full_name || "Not provided"}</Link></td>
                  <td className="py-3 pr-3">{p.email}</td><td className="py-3 pr-3">{p.country ?? "Not provided"}</td><td className="py-3 pr-3">{formatDate(p.created_at)}</td><td className="py-3"><StatusBadge status={p.client_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}
