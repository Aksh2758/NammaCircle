import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as S from "./seed";
import { LANGS, translate, type Lang } from "./i18n";
import { canSeePost, canJoinGroup } from "./visibility";

type State = {
  currentUserId: string | null;
  users: S.User[];
  posts: S.Post[];
  listings: S.Listing[];
  groups: S.Group[];
  events: S.EventItem[];
  language: Lang;
};

const KEY = "apnacircle-v1";
const initial = (): State => ({
  currentUserId: null,
  language: "en",
  users: S.seedUsers,
  posts: S.seedPosts,
  listings: S.seedListings,
  groups: S.seedGroups,
  events: S.seedEvents,
});

const uid = (p: string) => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4);
const toggle = (arr: string[], id: string) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);

function useStoreImpl() {
  const [state, setState] = useState<State>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = { ...initial(), ...JSON.parse(raw) } as State;
        setState({ ...saved, users: S.upgradeDemoHousing(saved.users) });
      }
    } catch {}
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const language = LANGS.some((l) => l.code === state.language) ? state.language : "en";
  useEffect(() => { document.documentElement.lang = language; }, [language]);

  const me = state.users.find((u) => u.id === state.currentUserId) ?? null;
  const userById = (id: string) => state.users.find((u) => u.id === id);
  const set = (fn: (s: State) => Partial<State>) => setState((s) => ({ ...s, ...fn(s) }));
  const mapPost = (id: string, fn: (p: S.Post) => S.Post) => set((s) => ({ posts: s.posts.map((p) => (p.id === id ? fn(p) : p)) }));
  const visible = (id: string) => { const p = state.posts.find((p) => p.id === id); return !!p && !!me && canSeePost(p, me, userById(p.userId)); };

  return {
    ...state, posts: me ? state.posts.filter((p) => canSeePost(p, me, userById(p.userId))) : [], hydrated, me, userById, language,
    t: (key: string, vars?: Record<string, string>) => translate(language, key, vars),
    setLanguage: (language: Lang) => set(() => ({ language })),
    login: (id: string) => set(() => ({ currentUserId: id })),
    logout: () => set(() => ({ currentUserId: null })),
    register: (u: Omit<S.User, "id" | "bio">) => {
      const id = uid("u");
      set((s) => ({ users: [...s.users, { ...u, id, bio: "" }], currentUserId: id }));
    },
    updateMe: (patch: Partial<S.User>) => set((s) => ({ users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...patch } : u)) })),
    addPost: (category: S.Category, text: string, scope: "area" | "society" = "area") => {
      if (!me || scope !== "area") return false;
      set((s) => ({ posts: [{ id: uid("p"), userId: me.id, category, text, scope, at: Date.now(), likes: [], saves: [], shares: 0, comments: [], society: me.society }, ...s.posts] }));
      return true;
    },
    deletePost: (id: string) => me && visible(id) && set((s) => ({ posts: s.posts.filter((p) => p.id !== id || p.userId !== me.id) })),
    toggleLike: (id: string) => me && visible(id) && mapPost(id, (p) => ({ ...p, likes: toggle(p.likes, me.id) })),
    toggleSave: (id: string) => me && visible(id) && mapPost(id, (p) => ({ ...p, saves: toggle(p.saves, me.id) })),
    share: (id: string) => visible(id) && mapPost(id, (p) => ({ ...p, shares: p.shares + 1 })),
    addComment: (id: string, text: string) => me && visible(id) && mapPost(id, (p) => ({ ...p, comments: [...p.comments, { id: uid("c"), userId: me.id, text, at: Date.now() }] })),
    addListing: (l: Omit<S.Listing, "id" | "userId" | "at">) => me && set((s) => ({ listings: [{ ...l, id: uid("l"), userId: me.id, at: Date.now() }, ...s.listings] })),
    deleteListing: (id: string) => set((s) => ({ listings: s.listings.filter((l) => l.id !== id) })),
    toggleJoin: (id: string) => me && set((s) => ({ groups: s.groups.map((g) => (g.id === id && canJoinGroup(g, me) ? { ...g, members: toggle(g.members, me.id) } : g)) })),
    toggleRsvp: (id: string) => me && set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, rsvps: toggle(e.rsvps, me.id) } : e)) })),
    resetDemo: () => setState({ ...initial(), language, currentUserId: state.currentUserId && S.seedUsers.some((u) => u.id === state.currentUserId) ? state.currentUserId : null }),
  };
}

type Store = ReturnType<typeof useStoreImpl>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStoreImpl()}>{children}</Ctx.Provider>;
}
export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
}

export function timeAgo(t: number) {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}
export const inr = (n: number) => (n === 0 ? "Free" : "₹" + n.toLocaleString("en-IN"));
export const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
