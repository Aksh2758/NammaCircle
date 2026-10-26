import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { AppShell, Avatar, Empty } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/profile")({
  head: () => meta("Your profile", "Your posts, saved items and RSVPs on ApnaCircle."),
  component: () => <AppShell><Profile /></AppShell>,
});

function Profile() {
  const { me, posts, listings, events, t } = useStore();
  const [tab, setTab] = useState<"posts" | "saved">("posts");
  if (!me) return null;
  const mine = posts.filter((p) => p.userId === me.id);
  const saved = posts.filter((p) => p.saves.includes(me.id));
  const list = tab === "posts" ? mine : saved;
  return (
    <div className="space-y-4">
      <div className="card overflow-hidden">
        <div className="h-28 bg-hero" />
        <div className="px-5 pb-5">
          <div className="-mt-10 flex items-end justify-between">
            <div className="rounded-full border-4 border-card"><Avatar name={me!.name} size={80} /></div>
            <Link to="/settings" className="btn-ghost">Edit profile</Link>
          </div>
          <h1 className="mt-3 text-2xl font-semibold">{me!.name}</h1>
          <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin size={14} />{me.society || me.area}, {me.locality}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t(`home.${me.homeType ?? "Apartment"}`)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Demo account · not verified</p>
          {me!.bio && <p className="mt-3 text-sm">{me!.bio}</p>}
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[["Posts", mine.length], ["Listings", listings.filter((l) => l.userId === me!.id).length], ["RSVPs", events.filter((e) => e.rsvps.includes(me!.id)).length]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-secondary py-3"><p className="text-xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{k}</p></div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2"><button data-active={tab === "posts"} onClick={() => setTab("posts")} className="chip">My posts</button><button data-active={tab === "saved"} onClick={() => setTab("saved")} className="chip">Saved</button></div>
      {list.length ? list.map((p) => <PostCard key={p.id} post={p} />) : <Empty title={tab === "posts" ? "No posts yet" : "Nothing saved"} text={tab === "posts" ? "Share something with your neighbours from the feed." : "Tap the bookmark on any post to save it here."} />}
    </div>
  );
}
