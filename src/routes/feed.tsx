import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Avatar, Empty } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/seed";
import { meta } from "@/lib/meta";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/feed")({
  head: () => meta("Neighbourhood feed", "Posts, safety alerts and recommendations from neighbours in your circle."),
  component: () => <AppShell><Feed /></AppShell>,
});

function Feed() {
  const { me, posts, addPost, userById, t } = useStore();
  const [view, setView] = useState<"area" | "society">("area");
  const [audience, setAudience] = useState<"area" | "society">("area");
  const [cat, setCat] = useState<Category | "All">("All");
  const [q, setQ] = useState("");
  const [text, setText] = useState("");
  const [newCat, setNewCat] = useState<Category>("General");

  const list = posts.filter((p) => (p.scope ?? "area") === view && (cat === "All" || p.category === cat) && (p.text + (userById(p.userId)?.name ?? "")).toLowerCase().includes(q.toLowerCase()));
  const submit = () => {
    if (text.trim().length < 5) { toast.error(t("feed.short")); return; }
    if (!addPost(newCat, text.trim(), audience)) { toast.error("Apartment-only posting is locked until resident verification is configured."); return; }
    setText("");
    toast.success(t("feed.posted"));
  };

  if (!me) return null;
  return (
    <div className="space-y-4">
      <div className="flex gap-2" role="tablist" aria-label="Feed audience">{(["area", "society"] as const).map((v) => <Button role="tab" aria-selected={view === v} variant={view === v ? "default" : "outline"} key={v} onClick={() => setView(v)}>{t(v === "area" ? "feed.myArea" : "feed.myApartment")}</Button>)}</div>
      {view === "society" && <p role="status" className="border-l-2 border-primary pl-3 text-sm text-muted-foreground">Apartment access is locked. Verified resident sign-in must be configured before private posts can be created or read.</p>}
      <div className="card p-4">
        <div className="flex gap-3">
          <Avatar name={me.name} />
          <textarea className="field min-h-20 resize-none" placeholder={t("feed.placeholder", { name: me.name.split(" ")[0] ?? me.name })} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <select aria-label="Post audience" className="field w-auto max-w-full" value={audience} onChange={(e) => setAudience(e.target.value as "area" | "society")}><option value="area">{t("feed.toArea")}</option><option value="society">{t("feed.toSociety")} · Locked</option></select>
          <select aria-label="Post category" className="field w-auto" value={newCat} onChange={(e) => setNewCat(e.target.value as Category)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
          </select>
          <Button onClick={submit}>{t("feed.post")}</Button>
        </div>
      </div>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input className="field pl-9" placeholder={t("feed.search")} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {(["All", ...CATEGORIES] as const).map((c) => <Button variant="ghost" key={c} data-active={cat === c} onClick={() => setCat(c)} className="chip">{t(`cat.${c}`)}</Button>)}
      </div>
      {list.length ? list.map((p) => <PostCard key={p.id} post={p} />) : <Empty title={t("feed.empty")} text={view === "society" ? "Resident verification required." : t("feed.emptyText")} />}
    </div>
  );
}
