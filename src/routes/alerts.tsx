import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Droplets, Zap, Car, Construction, PawPrint, Info } from "lucide-react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { seedAlerts, type Alert } from "@/lib/seed";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/alerts")({
  head: () => meta("Civic alerts", "Simulated water cut, power outage, traffic and lost pet alerts for your area."),
  component: () => <AppShell><Alerts /></AppShell>,
});

const ICON = { "Water cut": Droplets, "Power outage": Zap, Traffic: Car, "Road repair": Construction, "Lost pet": PawPrint };

function Alerts() {
  const [t, setT] = useState<"All" | Alert["type"]>("All");
  const list = seedAlerts.filter((a) => t === "All" || a.type === t);
  return (
    <>
      <PageHeader title="Civic alerts" />
      <div className="mb-4 flex items-start gap-3 rounded-xl bg-saffron-soft p-4 text-sm">
        <Info size={18} className="mt-0.5 shrink-0 text-saffron" />
        <p><b>Simulated demo data.</b> These alerts are fictional and not sourced from any civic authority.</p>
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto">{(["All", ...Object.keys(ICON)] as const).map((k) => <button key={k} data-active={t === k} onClick={() => setT(k as typeof t)} className="chip">{k}</button>)}</div>
      <div className="space-y-3">
        {list.map((a) => {
          const Icon = ICON[a.type];
          return (
            <div key={a.id} className="card flex gap-4 p-5">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${a.severity === "High" ? "bg-saffron-soft text-destructive" : "bg-primary-soft text-primary"}`}><Icon size={20} /></div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{a.title}</p><span className="demo-tag">Demo</span><span className="text-xs text-muted-foreground">{a.severity} priority</span></div>
                <p className="mt-1 text-sm text-muted-foreground">{a.detail}</p>
                <p className="mt-2 text-xs font-semibold">{a.area} · {a.when}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
