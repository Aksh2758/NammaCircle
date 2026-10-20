import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Avatar, Empty } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/seed";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/feed")({
  head: () => meta("Neighbourhood feed", "Posts, safety alerts and recommendations from neighbours in your circle."),
  component: () => <AppShell><Feed /></AppShell>,
});

function Feed() {
  const { me, posts, addPost, userById } = useStore();
  const [cat, setCat] = useState<Category | "All">("All");
  const [q, setQ] = useState("");
  const [text, setText] = useState("");
  const [newCat, setNewCat] = useState<Category>("General");

  const list = posts.filter((p) => (cat === "All" || p.category === cat) && (p.text + (userById(p.userId)?.name ?? "")).toLowerCase().includes(q.toLowerCase()));
  const submit = () => {
    if (text.trim().length < 5) { toast.error("Write at least 5 characters."); return; }
    addPost(newCat, text.trim());
    setText("");
    toast.success("Posted to your circle");
  };

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex gap-3">
          <Avatar name={me!.name} />
          <textarea className="field min-h-20 resize-none" placeholder={`What's happening in ${me!.society}, ${me!.name.split(" ")[0]}?`} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <select className="field w-auto" value={newCat} onChange={(e) => setNewCat(e.target.value as Category)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <button onClick={submit} className="btn">Post</button>
        </div>
      </div>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input className="field pl-9" placeholder="Search posts and neighbours" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {(["All", ...CATEGORIES] as const).map((c) => <button key={c} data-active={cat === c} onClick={() => setCat(c)} className="chip">{c}</button>)}
      </div>
      {list.length ? list.map((p) => <PostCard key={p.id} post={p} />) : <Empty title="Nothing here yet" text="No posts match. Try another category or be the first to post." />}
    </div>
  );
}
