import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Avatar, Empty, PageHeader } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";
import { canJoinGroup } from "@/lib/visibility";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/groups")({
  head: () => meta("Societies & groups", "Join your apartment society, neighbourhood and interest circles."),
  component: () => <AppShell><Groups /></AppShell>,
});

function Groups() {
  const { groups, me, toggleJoin, userById, posts, t } = useStore();
  const [kind, setKind] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const g = groups.find((x) => x.id === openId);

  const join = (id: string, name: string, joined: boolean) => { const group = groups.find((g) => g.id === id); if (!me || !group || !canJoinGroup(group, me)) return; toggleJoin(id); toast(`${t(joined ? "groups.leave" : "groups.joined")} ${name}`); };
  if (!me) return null;

  if (g) {
    const joined = g.kind !== "Society" && g.members.includes(me.id);
    const allowed = canJoinGroup(g, me);
    const gp = allowed ? posts.filter((p) => g.members.includes(p.userId)).slice(0, 5) : [];
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => setOpenId(null)} className="flex items-center gap-1 text-sm font-semibold text-muted-foreground"><ChevronLeft size={16} />{t("groups.title")}</Button>
        <div className="card overflow-hidden">
          <div className="h-24 bg-hero" />
          <div className="p-5">
            <span className="text-xs font-semibold text-primary">{g.kind}</span>
            <h1 className="text-2xl font-semibold">{g.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{g.baseMembers + g.members.length} members</span>
              <Button disabled={!allowed} onClick={() => join(g.id, g.name, joined)}>{t(!allowed ? "groups.residentsOnly" : joined ? "groups.leave" : "groups.join")}</Button>
            </div>
          </div>
        </div>
        {!allowed && <p role="status" className="text-sm text-muted-foreground">Apartment membership and private posts are locked until verified resident sign-in is configured.</p>}
        {allowed && <div className="card p-4">
          <h3 className="mb-3 font-semibold">Members on ApnaCircle</h3>
          <div className="flex flex-wrap gap-3">{g.members.map((m) => <div key={m} className="flex items-center gap-2 text-sm"><Avatar name={userById(m)?.name ?? "?"} size={30} />{userById(m)?.name}</div>)}</div>
          {g.members.length === 0 && <p className="text-sm text-muted-foreground">Be the first to join.</p>}
        </div>}
        <h3 className="font-semibold">Recent posts</h3>
        {gp.length ? gp.map((p) => <PostCard key={p.id} post={p} />) : <Empty title="No posts yet" text="Posts from members will appear here." />}
      </div>
    );
  }

  const list = groups.filter((x) => x.locality.toLowerCase() === me.locality.toLowerCase() && (kind === "All" || x.kind === kind || (kind === "Joined" && canJoinGroup(x, me) && x.members.includes(me.id))));
  return (
    <>
      <PageHeader title={t("groups.title")} subtitle={me.locality} />
      <div className="mb-4 flex gap-2 overflow-x-auto">{["All", "Joined", "Society", "Neighborhood", "Interest"].map((k) => <Button variant="ghost" key={k} data-active={kind === k} onClick={() => setKind(k)} className="chip">{t(k === "All" ? "cat.All" : k === "Neighborhood" ? "kind.Area" : `kind.${k}`)}</Button>)}</div>
      {list.length === 0 ? <Empty title="No groups" text="You haven't joined any groups yet." /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((x) => {
            const allowed = canJoinGroup(x, me);
            const joined = allowed && x.members.includes(me.id);
            return (
              <div key={x.id} className="card flex flex-col p-5">
                <Button variant="ghost" onClick={() => setOpenId(x.id)} className="h-auto flex-1 flex-col items-start whitespace-normal p-0 text-left">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><Users size={20} /></div>
                  <p className="mt-3 text-xs font-semibold text-primary">{x.kind}</p>
                  <p className="text-lg font-semibold">{x.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{x.description}</p>
                </Button>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{x.baseMembers + x.members.length} members</span>
                  <Button disabled={!allowed} onClick={() => join(x.id, x.name, joined)}>{t(!allowed ? "groups.residentsOnly" : joined ? "groups.joined" : "groups.join")}</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
