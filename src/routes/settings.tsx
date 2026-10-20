import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell, Avatar, PageHeader } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { LOCALITIES } from "@/lib/seed";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/settings")({
  head: () => meta("Settings", "Edit your profile, switch demo accounts and manage your ApnaCircle demo."),
  component: () => <AppShell><Settings /></AppShell>,
});

function Settings() {
  const { me, users, updateMe, login, logout, resetDemo } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: me!.name, bio: me!.bio, locality: me!.locality, society: me!.society });

  const save = () => {
    if (f.name.trim().length < 2) { toast.error("Name is too short."); return; }
    if (!f.society) { toast.error("Choose a society."); return; }
    updateMe({ ...f, name: f.name.trim() });
    toast.success("Profile updated");
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" />
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">Profile</h2>
        <input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Name" />
        <textarea className="field" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} placeholder="A short bio" maxLength={160} />
        <select className="field" value={f.locality} onChange={(e) => setF({ ...f, locality: e.target.value, society: "" })}>{Object.keys(LOCALITIES).map((l) => <option key={l}>{l}</option>)}</select>
        <select className="field" value={f.society} onChange={(e) => setF({ ...f, society: e.target.value })}><option value="">Select society</option>{(LOCALITIES[f.locality] ?? []).map((s) => <option key={s}>{s}</option>)}</select>
        <button onClick={save} className="btn">Save changes</button>
      </section>
      <section className="card p-5">
        <h2 className="mb-3 text-lg font-semibold">Switch demo account</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {users.filter((u) => u.id !== me!.id).map((u) => (
            <button key={u.id} onClick={() => { login(u.id); toast(`Switched to ${u.name}`); navigate({ to: "/feed" }); }} className="flex items-center gap-3 rounded-xl border p-3 text-left hover:bg-secondary">
              <Avatar name={u.name} size={34} /><div><p className="text-sm font-semibold">{u.name}</p><p className="text-xs text-muted-foreground">{u.society}</p></div>
            </button>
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
