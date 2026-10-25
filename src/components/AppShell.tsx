import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Home, Wrench, ShoppingBag, Users, Bell, CalendarDays, User, Settings, LogOut, MapPin } from "lucide-react";
import { useStore, initials } from "@/lib/store";
import { LanguagePicker } from "./LanguagePicker";

const NAV = [
  { to: "/feed", label: "Feed", icon: Home },
  { to: "/services", label: "Services", icon: Wrench },
  { to: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/groups", label: "Societies", icon: Users },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/events", label: "Events", icon: CalendarDays },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials(name)}
    </div>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-hero font-display text-lg font-bold text-primary-foreground">A</div>
      <span className="font-display text-xl font-semibold">ApnaCircle</span>
    </Link>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="card p-10 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function Discovery() {
  const { events, groups } = useStore();
  return (
    <aside className="hidden w-72 shrink-0 space-y-4 xl:block">
      <div className="card p-4">
        <div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">Upcoming events</h3><span className="demo-tag">Demo</span></div>
        {events.slice(0, 3).map((e) => (
          <Link key={e.id} to="/events" className="flex gap-3 rounded-lg p-2 hover:bg-secondary">
            <span className="text-2xl">{e.emoji}</span>
            <div><p className="text-sm font-semibold leading-tight">{e.title}</p><p className="text-xs text-muted-foreground">{new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {e.time}</p></div>
          </Link>
        ))}
      </div>
      <div className="card p-4">
        <h3 className="mb-2 font-semibold">Circles to explore</h3>
        {groups.slice(2, 5).map((g) => (
          <Link key={g.id} to="/groups" className="block rounded-lg p-2 hover:bg-secondary">
            <p className="text-sm font-semibold">{g.name}</p><p className="text-xs text-muted-foreground">{g.baseMembers + g.members.length} members</p>
          </Link>
        ))}
      </div>
      <p className="px-2 text-xs text-muted-foreground">ApnaCircle is a demo prototype. All people, businesses and alerts are fictional and unverified.</p>
    </aside>
  );
}

export function AppShell({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const { me, hydrated, logout, t } = useStore();
  const labelFor = (to: string) => t(`nav.${to === "/marketplace" ? "marketplace" : to.slice(1)}`);
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (hydrated && !me) navigate({ to: "/login" });
  }, [hydrated, me, navigate]);

  if (!hydrated || !me) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">{t("common.loading")}</div>;

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Logo />
          <LanguagePicker />
          <Link to="/profile"><Avatar name={me.name} size={34} /></Link>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col lg:flex">
          <Logo />
          <div className="mt-4 flex items-center gap-1 text-xs text-muted-foreground"><MapPin size={12} />{me.society || me.area}, {me.locality.split(",")[0]}</div>
          <div className="mt-3"><LanguagePicker /></div>
          <nav className="mt-6 space-y-1">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${path.startsWith(to) ? "bg-primary-soft text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                <Icon size={18} />{labelFor(to)}
              </Link>
            ))}
          </nav>
          <div className="mt-auto card flex items-center gap-3 p-3">
            <Avatar name={me.name} size={36} />
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{me.name}</p><p className="truncate text-xs text-muted-foreground">Demo account</p></div>
            <button aria-label="Log out" onClick={() => { logout(); navigate({ to: "/" }); }} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary"><LogOut size={16} /></button>
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
        {!wide && <Discovery />}
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t bg-card lg:hidden">
        {NAV.slice(0, 6).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ${path.startsWith(to) ? "text-primary" : "text-muted-foreground"}`}>
            <Icon size={20} />{labelFor(to)}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-3xl font-semibold">{title}</h1>{subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}</div>
      {action}
    </div>
  );
}
