import { cn } from "@/lib/utils";

type Msg = { id: string; body: string; from_admin: boolean; created_at: string };

export function MessageThread({ messages, viewer }: { messages: Msg[]; viewer: "client" | "admin" }) {
  return (
    <ul className="space-y-3">
      {messages.map((m) => {
        const mine = viewer === "admin" ? m.from_admin : !m.from_admin;
        return (
          <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[80%] px-4 py-3 text-sm", mine ? "bg-navy text-navy-foreground" : "bg-secondary")}>
              <p className="whitespace-pre-line">{m.body}</p>
              <p className={cn("mt-1 text-[0.65rem] uppercase tracking-wider", mine ? "text-navy-foreground/60" : "text-muted-foreground")}>
                {m.from_admin ? "Bravonic Coreteam" : viewer === "admin" ? "Client" : "You"} · {new Date(m.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
