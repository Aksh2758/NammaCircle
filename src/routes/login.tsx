import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Logo, Avatar } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { LOCALITIES } from "@/lib/seed";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/login")({
  validateSearch: z.object({ mode: z.enum(["login", "register"]).optional() }),
  head: () => meta("Log in or join", "Pick a demo neighbour or create your own ApnaCircle account for your locality and society."),
  component: Login,
});

function Login() {
  const { mode } = Route.useSearch();
  const { users, login, register } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState(mode ?? "login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [locality, setLocality] = useState("");
  const [society, setSociety] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [err, setErr] = useState("");

  const go = (id: string) => { login(id); navigate({ to: "/feed" }); };
  const submit = () => {
    if (name.trim().length < 2) return setErr("Please enter your full name.");
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ""))) return setErr("Enter a valid 10-digit Indian mobile number.");
    if (!locality || !society) return setErr("Choose your locality and society.");
    if (!otpSent) { setErr(""); return setOtpSent(true); }
    if (otp !== "123456") return setErr("Demo OTP is 123456.");
    register({ name: name.trim(), phone, locality, society });
    navigate({ to: "/feed" });
  };

  return (
    <div className="min-h-screen bg-secondary">
      <div className="mx-auto max-w-lg px-5 py-8">
        <Logo />
        <div className="card mt-8 p-6 sm:p-8">
          <div className="mb-6 grid grid-cols-2 rounded-full bg-secondary p-1">
            {(["login", "register"] as const).map((t) => (
              <button key={t} onClick={() => { setTab(t); setErr(""); }} className={`rounded-full py-2 text-sm font-semibold ${tab === t ? "bg-card shadow" : "text-muted-foreground"}`}>{t === "login" ? "Demo login" : "Register"}</button>
            ))}
          </div>
          {tab === "login" ? (
            <>
              <h1 className="text-2xl font-semibold">Pick a demo neighbour</h1>
              <p className="mt-1 text-sm text-muted-foreground">Fictional accounts — no password needed.</p>
              <div className="mt-5 space-y-2">
                {users.map((u) => (
                  <button key={u.id} onClick={() => go(u.id)} className="flex w-full items-center gap-3 rounded-xl border p-3 text-left hover:border-primary hover:bg-primary-soft">
                    <Avatar name={u.name} />
                    <div><p className="font-semibold">{u.name}</p><p className="text-xs text-muted-foreground">{u.society} · {u.locality}</p></div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <h1 className="text-2xl font-semibold">Join your circle</h1>
              <input className="field" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="field" placeholder="Mobile number (10 digits)" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <select className="field" value={locality} onChange={(e) => { setLocality(e.target.value); setSociety(""); }}>
                <option value="">Select locality</option>
                {Object.keys(LOCALITIES).map((l) => <option key={l}>{l}</option>)}
              </select>
              <select className="field" value={society} disabled={!locality} onChange={(e) => setSociety(e.target.value)}>
                <option value="">Select society / RWA</option>
                {(LOCALITIES[locality] ?? []).map((s) => <option key={s}>{s}</option>)}
              </select>
              {otpSent && (
                <div>
                  <input className="field" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
                  <p className="mt-1 text-xs text-muted-foreground"><span className="demo-tag mr-1">Demo</span>No SMS is sent. Use OTP <b>123456</b>.</p>
                </div>
              )}
              {err && <p className="text-sm text-destructive">{err}</p>}
              <button onClick={submit} className="btn w-full py-3">{otpSent ? "Verify & join" : "Send demo OTP"}</button>
            </div>
          )}
        </div>
        <Link to="/" className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground">← Back to home</Link>
      </div>
    </div>
  );
}
