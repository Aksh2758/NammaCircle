import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Wrench, ShoppingBag, Bell, CalendarDays, Users } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { Logo } from "@/components/AppShell";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/")({
  head: () => meta("Your neighborhood, connected", "ApnaCircle brings your locality and apartment society together — safety alerts, trusted recommendations, marketplace and events."),
  component: Landing,
});

const FEATURES = [
  { icon: ShieldCheck, t: "Safety first", d: "Share alerts and look out for each other." },
  { icon: Wrench, t: "Local services", d: "Electricians, tutors, tiffins rated by neighbours." },
  { icon: ShoppingBag, t: "Marketplace", d: "Buy, sell or give away within your circle." },
  { icon: Users, t: "Society groups", d: "Your apartment, your RWA, your interests." },
  { icon: Bell, t: "Civic alerts", d: "Water cuts, power outages, traffic updates." },
  { icon: CalendarDays, t: "Events", d: "Diwali melas, clean-ups and more." },
];

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Logo />
        <div className="flex gap-2">
          <Link to="/login" className="btn-ghost">Log in</Link>
          <Link to="/login" search={{ mode: "register" }} className="btn hidden sm:inline-flex">Join your circle</Link>
        </div>
      </header>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <span className="demo-tag">Demo prototype</span>
          <h1 className="mt-4 text-5xl font-semibold leading-[1.05] md:text-6xl">Your galli, your society, <em className="text-primary">your circle.</em></h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">Connect with the neighbours around you — from Indiranagar to Andheri. Get help, share alerts, find a good plumber, and never miss the society Diwali mela.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login" search={{ mode: "register" }} className="btn px-6 py-3 text-base">Find my neighbourhood</Link>
            <Link to="/login" className="btn-ghost px-6 py-3 text-base">Try a demo account</Link>
          </div>
        </div>
        <div className="relative">
          <img src={hero} alt="Neighbours chatting on a leafy Indian residential street" width={1280} height={960} className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl" />
          <div className="card absolute -bottom-6 left-4 max-w-xs p-4 sm:left-8">
            <p className="text-xs font-semibold text-primary">Safety · 2h ago</p>
            <p className="mt-1 text-sm">"Found a set of keys near 100 Feet Road — message me to claim!"</p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, t, d }) => (
            <div key={t} className="card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon size={22} /></div>
              <h3 className="mt-4 text-xl font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="border-t py-8 text-center text-xs text-muted-foreground">ApnaCircle is a demonstration prototype. All people, businesses and alerts shown are fictional and unverified.</footer>
    </div>
  );
}
