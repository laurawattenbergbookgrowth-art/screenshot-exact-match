import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { MessageThread } from "@/components/portal/MessageThread";

export const Route = createFileRoute("/_authenticated/portal/messages")({ component: MessagesPage });

function MessagesPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const q = useQuery({
    queryKey: ["portal", "messages", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("messages").select("*").eq("client_id", user!.id).order("created_at");
      if (error) throw error;
      return data;
    },
  });
  async function send() {
    if (!user || body.trim().length < 2) return;
    setBusy(true);
    const { error } = await supabase.from("messages").insert({ client_id: user.id, sender_id: user.id, from_admin: false, body: body.trim() });
    setBusy(false);
    if (error) return void toast.error("Your message could not be sent.");
    setBody("");
    qc.invalidateQueries({ queryKey: ["portal", "messages"] });
  }
  return (
    <>
      <PageTitle title="Messages" description="A private conversation with the Bravonic team about your projects." />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>No messages yet. Send us a note below.</Empty> : <MessageThread messages={q.data} viewer="client" />}
        <div className="mt-5 space-y-3 border-t border-border pt-5">
          <Textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message…" aria-label="Message" />
          <Button variant="navy" onClick={send} disabled={busy || body.trim().length < 2}>{busy ? <Loader2 className="animate-spin" /> : <Send />} Send</Button>
        </div>
      </Panel>
    </>
  );
}
