import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Plus, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Empty, PageHeader } from "@/components/AppShell";
import { useStore, inr, timeAgo } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/marketplace")({
  head: () => meta("Marketplace", "Buy, sell and give away pre-loved items with neighbours, priced in rupees."),
  component: () => <AppShell wide><Market /></AppShell>,
});

const CATS = ["Furniture", "Electronics", "Home", "Books", "Sports", "Clothing", "Other"];
const EMOJI: Record<string, string> = { Furniture: "🪑", Electronics: "📱", Home: "🏠", Books: "📚", Sports: "⚽", Clothing: "👕", Other: "📦" };

function Market() {
  const { listings, me, userById, addListing, deleteListing } = useStore();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", price: "", category: "Home", condition: "Good", description: "", free: false });
  const [err, setErr] = useState("");

  const list = listings.filter((l) => (cat === "All" || (cat === "Free" ? l.price === 0 : l.category === cat)) && (l.title + l.description).toLowerCase().includes(q.toLowerCase()));
  const save = () => {
    const price = f.free ? 0 : Number(f.price);
    if (f.title.trim().length < 3) return setErr("Title must be at least 3 characters.");
    if (!f.free && (!Number.isFinite(price) || price <= 0 || price > 10000000)) return setErr("Enter a valid price in ₹, or mark as free.");
    addListing({ title: f.title.trim(), price, category: f.category, condition: f.condition, description: f.description.trim(), emoji: EMOJI[f.category] ?? "📦" });
    setOpen(false); setErr(""); setF({ title: "", price: "", category: "Home", condition: "Good", description: "", free: false });
    toast.success("Listing published");
  };

  return (
    <>
      <PageHeader title="Marketplace" subtitle="Buy, sell or give away within your neighbourhood." action={<button onClick={() => setOpen(true)} className="btn"><Plus size={16} />New listing</button>} />
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input className="field pl-9" placeholder="Search listings" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">{["All", "Free", ...CATS].map((x) => <button key={x} data-active={cat === x} onClick={() => setCat(x)} className="chip">{x}</button>)}</div>
      {list.length === 0 ? <Empty title="No listings" text="Nothing matches — why not list something?" /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((l) => (
            <div key={l.id} className="card overflow-hidden">
              <div className="flex aspect-[4/3] items-center justify-center bg-primary-soft text-6xl">{l.emoji}</div>
              <div className="p-4">
                <div className="flex items-center justify-between"><p className={`text-lg font-bold ${l.price === 0 ? "text-primary" : ""}`}>{inr(l.price)}</p><span className="text-xs text-muted-foreground">{l.condition}</span></div>
                <p className="font-semibold">{l.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{l.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{userById(l.userId)?.name} · {timeAgo(l.at)}</span>
                  {l.userId === me?.id ? <button onClick={() => { deleteListing(l.id); toast("Listing removed"); }} aria-label="Delete listing" className="rounded p-1 hover:bg-secondary"><Trash2 size={15} /></button>
                    : <button onClick={() => toast.success(`Interest sent to ${userById(l.userId)?.name} (demo)`)} className="font-semibold text-primary">I'm interested</button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-4 sm:items-center" onClick={() => setOpen(false)}>
          <div className="card w-full max-w-md space-y-3 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">New listing</h2><button onClick={() => setOpen(false)} aria-label="Close"><X /></button></div>
            <input className="field" placeholder="What are you selling?" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            <div className="flex gap-2">
              <input className="field" placeholder="Price ₹" inputMode="numeric" disabled={f.free} value={f.free ? "" : f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
              <label className="flex shrink-0 items-center gap-2 text-sm"><input type="checkbox" checked={f.free} onChange={(e) => setF({ ...f, free: e.target.checked })} />Free</label>
            </div>
            <div className="flex gap-2">
              <select className="field" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
              <select className="field" value={f.condition} onChange={(e) => setF({ ...f, condition: e.target.value })}>{["New", "Like new", "Good", "Used"].map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <textarea className="field" placeholder="Description (optional)" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button onClick={save} className="btn w-full py-3">Publish listing</button>
          </div>
        </div>
      )}
    </>
  );
}
