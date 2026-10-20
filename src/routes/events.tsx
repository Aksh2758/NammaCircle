import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Clock } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Empty, PageHeader } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/events")({
  head: () => meta("Community events", "Diwali melas, clean-up drives and meetups happening in your neighbourhood."),
  component: () => <AppShell><Events /></AppShell>,
});

function Events() {
  const { events, me, toggleRsvp } = useStore();
  const [mine, setMine] = useState(false);
  const list = [...events].sort((a, b) => a.date.localeCompare(b.date)).filter((e) => !mine || e.rsvps.includes(me!.id));
  return (
    <>
      <PageHeader title="Community events" subtitle="Sample events for demonstration." />
      <div className="mb-4 flex gap-2"><button data-active={!mine} onClick={() => setMine(false)} className="chip">All events</button><button data-active={mine} onClick={() => setMine(true)} className="chip">My RSVPs</button></div>
      {list.length === 0 ? <Empty title="No RSVPs yet" text="RSVP to an event and it will show up here." /> : (
        <div className="space-y-4">
          {list.map((e) => {
            const going = e.rsvps.includes(me!.id);
            const d = new Date(e.date);
            return (
              <div key={e.id} className="card flex flex-col gap-4 p-5 sm:flex-row">
                <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-primary-soft py-3 text-primary">
                  <span className="text-xs font-bold uppercase">{d.toLocaleDateString("en-IN", { month: "short" })}</span>
                  <span className="font-display text-3xl font-semibold">{d.getDate()}</span>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-semibold">{e.emoji} {e.title}</p>
                  <p className="text-xs text-muted-foreground">Hosted by {e.host}</p>
                  <p className="mt-2 text-sm">{e.description}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock size={13} />{e.time}</span><span className="flex items-center gap-1"><MapPin size={13} />{e.location}</span></div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span className="text-sm text-muted-foreground">{e.baseGoing + e.rsvps.length} going</span>
                  <button onClick={() => { toggleRsvp(e.id); toast(going ? "RSVP cancelled" : "You're going! 🎉"); }} className={going ? "btn-ghost" : "btn"}>{going ? "Going ✓" : "RSVP"}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
