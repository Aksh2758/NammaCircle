import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Avatar, Empty, PageHeader } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/groups")({
  head: () => meta("Societies & groups", "Join your apartment society, neighbourhood and interest circles."),
  component: () => <AppShell><Groups /></AppShell>,
});

function Groups() {
  const { groups, me, toggleJoin, userById, posts } = useStore();
  const [kind, setKind] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const g = groups.find((x) => x.id === openId);

  const join = (id: string, name: string, joined: boolean) => { toggleJoin(id); toast(joined ? `Left ${name}` : `Joined ${name}`); };

  if (g) {
    const joined = g.members.includes(me!.id);
    const gp = posts.filter((p) => g.name.startsWith(p.society.split(" ")[0] ?? "") || g.members.includes(p.userId)).slice(0, 5);
    return (
      <div className="space-y-4">
        <button onClick={() => setOpenId(null)} className="flex items-center gap-1 text-sm font-semibold text-muted-foreground"><ChevronLeft size={16} />All groups</button>
        <div className="card overflow-hidden">
          <div className="h-24 bg-hero" />
          <div className="p-5">
            <span className="text-xs font-semibold text-primary">{g.kind}</span>
            <h1 className="text-2xl font-semibold">{g.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{g.baseMembers + g.members.length} members</span>
              <button onClick={() => join(g.id, g.name, joined)} className={joined ? "btn-ghost" : "btn"}>{joined ? "Leave" : "Join"}</button>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <h3 className="mb-3 font-semibold">Members on ApnaCircle</h3>
          <div className="flex flex-wrap gap-3">{g.members.map((m) => <div key={m} className="flex items-center gap-2 text-sm"><Avatar name={userById(m)?.name ?? "?"} size={30} />{userById(m)?.name}</div>)}</div>
          {g.members.length === 0 && <p className="text-sm text-muted-foreground">Be the first to join.</p>}
        </div>
        <h3 className="font-semibold">Recent posts</h3>
        {gp.length ? gp.map((p) => <PostCard key={p.id} post={p} />) : <Empty title="No posts yet" text="Posts from members will appear here." />}
      </div>
    );
  }

  const list = groups.filter((x) => kind === "All" || x.kind === kind || (kind === "Joined" && x.members.includes(me!.id)));
  return (
    <>
      <PageHeader title="Societies & groups" subtitle={`Circles around ${me!.locality}`} />
      <div className="mb-4 flex gap-2 overflow-x-auto">{["All", "Joined", "Society", "Neighborhood", "Interest"].map((k) => <button key={k} data-active={kind === k} onClick={() => setKind(k)} className="chip">{k}</button>)}</div>
      {list.length === 0 ? <Empty title="No groups" text="You haven't joined any groups yet." /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((x) => {
            const joined = x.members.includes(me!.id);
            return (
              <div key={x.id} className="card flex flex-col p-5">
                <button onClick={() => setOpenId(x.id)} className="flex-1 text-left">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><Users size={20} /></div>
                  <p className="mt-3 text-xs font-semibold text-primary">{x.kind}</p>
                  <p className="text-lg font-semibold">{x.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{x.description}</p>
                </button>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{x.baseMembers + x.members.length} members</span>
                  <button onClick={() => join(x.id, x.name, joined)} className={joined ? "btn-ghost" : "btn"}>{joined ? "Joined ✓" : "Join"}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
