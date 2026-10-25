import { useState } from "react";
import { Heart, MessageCircle, Bookmark, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "./AppShell";
import { useStore, timeAgo } from "@/lib/store";
import type { Post } from "@/lib/seed";
import { Button } from "./ui/button";
import { canSeePost } from "@/lib/visibility";
import { translateLocally } from "@/lib/translation";

export function PostCard({ post }: { post: Post }) {
  const { me, userById, toggleLike, toggleSave, share, addComment, deletePost, language, t } = useStore();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState<{ language: string; text: string } | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const showTranslation = translated?.language === language;
  const doTranslate = async () => {
    if (showTranslation) { setTranslated(null); return; }
    setTranslating(true); setTranslationError("");
    try { const result = await translateLocally(post.text, language); setTranslated({ language, text: result }); }
    catch (e) { setTranslationError(e instanceof Error ? e.message : "On-device translation is unavailable."); }
    finally { setTranslating(false); }
  };
  const author = userById(post.userId);
  const liked = !!me && post.likes.includes(me.id);
  const saved = !!me && post.saves.includes(me.id);

  const doShare = async () => {
    share(post.id);
    try { await navigator.clipboard.writeText(post.text); toast.success("Post text copied to share"); } catch { toast.success("Shared"); }
  };
  const send = () => {
    if (!text.trim()) return;
    addComment(post.id, text.trim());
    setText("");
  };

  if (!me || !canSeePost(post, me, author)) return null;
  return (
    <article className="card p-5">
      <div className="flex items-start gap-3">
        <Avatar name={author?.name ?? "?"} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{author?.name}</p>
          <p className="text-xs text-muted-foreground">{author?.locality} · {timeAgo(post.at)}</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${post.category === "Safety" ? "bg-saffron-soft text-destructive" : "bg-primary-soft text-primary"}`}>{t(`cat.${post.category}`)}</span>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed">{showTranslation ? translated.text : post.text}</p>
      <Button variant="link" className="mt-1 h-auto px-0 whitespace-normal" onClick={doTranslate} disabled={translating}>{t(translating ? "post.translating" : showTranslation ? "post.original" : "post.translate")}</Button>
      {translationError && <p role="status" className="mt-1 text-sm text-muted-foreground">{translationError}</p>}
      <div className="mt-4 flex items-center gap-1 border-t pt-3 text-sm text-muted-foreground">
        <Button variant="ghost" onClick={() => toggleLike(post.id)} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 hover:bg-secondary ${liked ? "text-destructive" : ""}`} aria-label="Like"><Heart size={17} fill={liked ? "currentColor" : "none"} />{post.likes.length}</Button>
        <Button variant="ghost" onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 hover:bg-secondary" aria-label="Comments"><MessageCircle size={17} />{post.comments.length}</Button>
        <Button variant="ghost" onClick={doShare} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 hover:bg-secondary" aria-label="Share"><Share2 size={17} />{post.shares}</Button>
        <div className="ml-auto flex">
          {me?.id === post.userId && <Button variant="ghost" onClick={() => { deletePost(post.id); toast("Post deleted"); }} className="rounded-full p-2 hover:bg-secondary" aria-label="Delete"><Trash2 size={17} /></Button>}
          <Button variant="ghost" onClick={() => { toggleSave(post.id); toast(saved ? "Removed from saved" : "Saved"); }} className={`rounded-full p-2 hover:bg-secondary ${saved ? "text-primary" : ""}`} aria-label="Save"><Bookmark size={17} fill={saved ? "currentColor" : "none"} /></Button>
        </div>
      </div>
      {open && (
        <div className="mt-3 space-y-3">
          {post.comments.map((c) => (
            <div key={c.id} className="flex gap-2">
              <Avatar name={userById(c.userId)?.name ?? "?"} size={30} />
              <div className="rounded-2xl bg-secondary px-3 py-2 text-sm"><b>{userById(c.userId)?.name}</b> <span className="text-xs text-muted-foreground">{timeAgo(c.at)}</span><p>{c.text}</p></div>
            </div>
          ))}
          <div className="flex gap-2">
            <input className="field" placeholder={t("post.comment")} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
            <Button variant="ghost" onClick={send} disabled={!text.trim()} className="btn">{t("feed.post")}</Button>
          </div>
        </div>
      )}
    </article>
  );
}
