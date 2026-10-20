import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Star, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Empty, PageHeader } from "@/components/AppShell";
import { seedServices } from "@/lib/seed";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/services")({
  head: () => meta("Local services", "Find electricians, plumbers, tutors, maids and tiffin providers recommended near you."),
  component: () => <AppShell><Services /></AppShell>,
});

const TYPES = ["All", "Electrician", "Plumber", "Tutor", "Maid", "Tiffin"];

function Services() {
  const [t, setT] = useState("All");
  const [q, setQ] = useState("");
  const list = seedServices.filter((s) => (t === "All" || s.type === t) && (s.name + s.about + s.area).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.rating - a.rating);
  return (
    <>
      <PageHeader title="Local services" subtitle="Demo listings with sample ratings — not verified by ApnaCircle." />
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input className="field pl-9" placeholder="Search by name, skill or area" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">{TYPES.map((x) => <button key={x} data-active={t === x} onClick={() => setT(x)} className="chip">{x}</button>)}</div>
      {list.length === 0 ? <Empty title="No providers found" text="Try a different search." /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((s) => (
            <div key={s.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div><p className="text-lg font-semibold">{s.name}</p><p className="text-sm text-primary">{s.type}</p></div>
                <span className="demo-tag">Demo</span>
              </div>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.about}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <span className="flex items-center gap-1 font-semibold"><Star size={15} className="fill-saffron text-saffron" />{s.rating} <span className="font-normal text-muted-foreground">({s.reviews})</span></span>
                <span className="flex items-center gap-1 text-muted-foreground"><MapPin size={14} />{s.area}</span>
                <span className="font-semibold">{s.price}</span>
              </div>
              <button onClick={() => toast(`Demo contact: ${s.phone}`, { description: "Fictional number for demonstration only." })} className="btn-ghost mt-4"><Phone size={15} />Contact</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
