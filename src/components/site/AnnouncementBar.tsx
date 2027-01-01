import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

const ANNOUNCEMENTS = [
  "AUTHOR DEVELOPMENT",
  "PUBLISHING OPPORTUNITIES",
  "SUBMISSION READINESS",
  "LITERARY-AGENT RESEARCH",
  "INTERNATIONAL PUBLISHING",
  "PROFESSIONAL AUTHOR SUPPORT",
  "MANUSCRIPT DEVELOPMENT",
];

function AnnouncementItems() {
  return (
    <span className="flex shrink-0 items-center gap-8 pr-8">
      {ANNOUNCEMENTS.map((item) => (
        <span key={item} className="inline-flex items-center gap-8 whitespace-nowrap">
          <span>{item}</span>
          <span aria-hidden="true" className="size-1 rounded-full bg-gold" />
        </span>
      ))}
    </span>
  );
}

export function AnnouncementBar() {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  return (
    <aside className="bg-navy-deep text-navy-foreground" aria-label="Bravonic Coreteam publishing services">
      <div className="container-editorial grid h-9 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0 overflow-hidden">
          <p className="sr-only">{ANNOUNCEMENTS.join(". ")}</p>
          <div aria-hidden="true" className="flex w-max text-[0.62rem] font-semibold tracking-[0.16em] text-navy-foreground/80">
            <div className="announcement-track flex" style={{ animationPlayState: playing ? "running" : "paused" }}>
              <AnnouncementItems />
              <AnnouncementItems />
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((current) => !current)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2 py-1 text-[0.65rem] font-semibold text-gold transition-colors hover:bg-navy/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          aria-label={playing ? "Pause scrolling announcements" : "Play scrolling announcements"}
        >
          {playing ? <Pause aria-hidden="true" className="size-3" /> : <Play aria-hidden="true" className="size-3" />}
          <span className="sr-only">{playing ? "Pause announcements" : "Play announcements"}</span>
        </button>
      </div>
    </aside>
  );
}