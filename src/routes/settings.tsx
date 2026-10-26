import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell, Avatar, PageHeader } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { HOME_TYPES, LOCALITIES, type User } from "@/lib/seed";
import { meta } from "@/lib/meta";
import { Button } from "@/components/ui/button";
import { validHousing } from "@/lib/housing";

export const Route = createFileRoute("/settings")({
  head: () => meta("Settings", "Edit your profile, switch demo accounts and manage your ApnaCircle demo."),
  component: () => <AppShell><Settings /></AppShell>,
});

function Settings() {
  const { me, users, updateMe, login, logout, resetDemo, t } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: me?.name ?? "", bio: me?.bio ?? "", locality: me?.locality ?? "", society: me?.society ?? "", area: me?.area ?? me?.locality.split(",")[0] ?? "", homeType: me?.homeType ?? "Apartment" as NonNullable<User["homeType"]> });

  const save = () => {
    if (f.name.trim().length < 2) { toast.error("Name is too short."); return; }
    if (!validHousing(f)) { toast.error("Enter your locality, street and apartment name if applicable."); return; }
    updateMe({ ...f, name: f.name.trim(), locality: f.locality.trim(), society: f.homeType === "Apartment" ? f.society.trim() : "" });
    toast.success("Profile updated");
  };

  if (!me) return null;
  return (
    <div className="space-y-5">
      <PageHeader title={t("nav.settings")} />
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">Profile</h2>
        <input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Name" />
        <textarea className="field" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} placeholder="A short bio" maxLength={160} />
        <label className="block text-sm">{t("login.locality")}<input className="field" placeholder="Your locality, city or village" aria-label={t("login.locality")} value={f.locality} onChange={(e) => setF({ ...f, locality: e.target.value, society: "" })} list="settings-localities" /></label>
        <datalist id="settings-localities">{Object.keys(LOCALITIES).map((l) => <option key={l} value={l} />)}</datalist>
        <label className="block text-sm">{t("login.area")}<input className="field" aria-label={t("login.area")} value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} /></label>
        <div className="grid grid-cols-3 gap-2">{HOME_TYPES.map((h) => <Button key={h} variant={f.homeType === h ? "default" : "outline"} aria-pressed={f.homeType === h} onClick={() => setF({ ...f, homeType: h, society: "" })} className="h-auto min-h-12 whitespace-normal px-2">{t(`home.${h}`)}</Button>)}</div>
        {f.homeType === "Apartment" && <label className="block text-sm">{t("login.society")}<input className="field" aria-label={t("login.society")} value={f.society} onChange={(e) => setF({ ...f, society: e.target.value })} /></label>}
        <Button onClick={save} className="btn">Save changes</Button>
        {me.location && <div className="border-t pt-3 text-sm"><p className="font-semibold">Saved GPS location</p><p>{me.location.latitude.toFixed(5)}, {me.location.longitude.toFixed(5)} · ±{me.location.accuracy} m</p><Button variant="ghost" size="sm" onClick={() => { updateMe({ location: undefined }); toast.success("GPS location removed"); }}>Remove location</Button></div>}
      </section>
      <section className="card p-5">
        <h2 className="mb-3 text-lg font-semibold">Switch demo account</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {HOME_TYPES.map((housing) => (
            <section key={housing} className="space-y-2" aria-label={t(`home.${housing}`)}>
              <h3 className="text-sm font-semibold text-primary">{t(`home.${housing}`)}</h3>
              {users.filter((u) => u.id !== me.id && (u.homeType ?? "Apartment") === housing).map((u) => (
                <Button variant="ghost" key={u.id} onClick={() => { login(u.id); toast(`Switched to ${u.name}`); navigate({ to: "/feed" }); }} className="h-auto min-h-16 w-full justify-start gap-3 rounded-lg border p-3 text-left whitespace-normal hover:bg-secondary">
                  <Avatar name={u.name} size={34} /><div className="min-w-0"><p className="text-sm font-semibold">{u.name}</p><p className="text-xs text-muted-foreground">{u.society || u.area}</p></div>
                </Button>
              ))}
            </section>
          ))}
        </div>
      </section>
      <section className="card flex flex-wrap gap-3 p-5">
        <button onClick={() => { resetDemo(); toast("Demo data reset"); }} className="btn-ghost">Reset demo data</button>
        <button onClick={() => { logout(); navigate({ to: "/" }); }} className="btn-ghost text-destructive">Log out</button>
      </section>
    </div>
  );
}
