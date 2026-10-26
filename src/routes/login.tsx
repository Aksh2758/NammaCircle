import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Logo, Avatar } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { HOME_TYPES, LOCALITIES } from "@/lib/seed";
import { meta } from "@/lib/meta";
import { Button } from "@/components/ui/button";
import { LanguagePicker } from "@/components/LanguagePicker";
import { detectLocation } from "@/lib/location";
import { MapPin } from "lucide-react";
import { validHousing } from "@/lib/housing";

export const Route = createFileRoute("/login")({
  validateSearch: z.object({ mode: z.enum(["login", "register"]).optional() }),
  head: () => meta("Log in or join", "Pick a demo neighbour or create your own ApnaCircle account for your locality and society."),
  component: Login,
});

function Login() {
  const { mode } = Route.useSearch();
  const { users, login, register, t } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState(mode ?? "login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [locality, setLocality] = useState("");
  const [society, setSociety] = useState("");
  const [homeType, setHomeType] = useState<(typeof HOME_TYPES)[number]>("Apartment");
  const [area, setArea] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState("");
  const locate = async () => {
    setLocating(true); setLocationStatus("");
    try { setLocationStatus(await detectLocation()); }
    catch { setLocationStatus("Location permission was denied or unavailable. Enter your locality and street below."); }
    finally { setLocating(false); }
  };
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [err, setErr] = useState("");

  const go = (id: string) => { login(id); navigate({ to: "/feed" }); };
  const submit = () => {
    if (name.trim().length < 2) return setErr("Please enter your full name.");
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ""))) return setErr("Enter a valid 10-digit Indian mobile number.");
    if (!validHousing({ locality, area, homeType, society })) return setErr("Enter your locality, street and apartment name if applicable.");
    if (!otpSent) { setErr(""); return setOtpSent(true); }
    if (otp !== "123456") return setErr("Demo OTP is 123456.");
    register({ name: name.trim(), phone, locality: locality.trim(), area: area.trim(), homeType, society: homeType === "Apartment" ? society.trim() : "" });
    navigate({ to: "/feed" });
  };

  return (
    <div className="min-h-screen bg-secondary">
      <div className="mx-auto max-w-lg px-5 py-8">
        <div className="flex items-center justify-between gap-3"><Logo /><LanguagePicker /></div>
        <div className="card mt-8 p-6 sm:p-8">
          <div className="mb-6 grid grid-cols-2 rounded-full bg-secondary p-1">
            {(["login", "register"] as const).map((t) => (
              <Button variant="ghost" key={t} onClick={() => { setTab(t); setErr(""); }} className={`rounded-full py-2 text-sm font-semibold ${tab === t ? "bg-card shadow" : "text-muted-foreground"}`}>{t === "login" ? "Demo login" : "Register"}</Button>
            ))}
          </div>
          {tab === "login" ? (
            <>
              <h1 className="text-2xl font-semibold">Pick a demo neighbour</h1>
              <p className="mt-1 text-sm text-muted-foreground">Fictional accounts — no password needed.</p>
              <div className="mt-5 space-y-2">
                {users.map((u) => (
                  <Button variant="ghost" key={u.id} onClick={() => go(u.id)} className="flex w-full items-center gap-3 rounded-xl border p-3 text-left hover:border-primary hover:bg-primary-soft">
                    <Avatar name={u.name} />
                    <div><p className="font-semibold">{u.name}</p><p className="text-xs text-muted-foreground">{u.society || u.area || t("home.Own house")} · {u.locality}</p></div>
                  </Button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <h1 className="text-2xl font-semibold">{t("login.join")}</h1>
              <input className="field" aria-label={t("login.name")} placeholder={t("login.name")} value={name} onChange={(e) => setName(e.target.value)} />
              <input className="field" aria-label={t("login.mobile")} placeholder={t("login.mobile")} inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <h2 className="font-semibold">{t("login.where")}</h2>
              <Button variant="outline" className="w-full whitespace-normal" disabled={locating} onClick={locate}><MapPin />{t(locating ? "login.locating" : "login.useLocation")}</Button>
              {locationStatus && <p role="status" className="text-sm text-muted-foreground">{locationStatus}</p>}
              <label className="block text-sm">{t("login.locality")}<input aria-label={t("login.locality")} className="field mt-1" list="localities" value={locality} onChange={(e) => { setLocality(e.target.value); setSociety(""); }} /></label>
              <datalist id="localities">{Object.keys(LOCALITIES).map((l) => <option key={l} value={l} />)}</datalist>
              <label className="block text-sm">{t("login.area")}<input aria-label={t("login.area")} className="field mt-1" value={area} onChange={(e) => setArea(e.target.value)} /></label>
              <div className="grid grid-cols-3 gap-2">{HOME_TYPES.map((h) => <Button variant={homeType === h ? "default" : "outline"} key={h} aria-pressed={homeType === h} onClick={() => { setHomeType(h); setSociety(""); }} className="h-auto min-h-12 whitespace-normal px-2">{t(`home.${h}`)}</Button>)}</div>
              {homeType === "Apartment" && <label className="block text-sm">{t("login.society")}<input aria-label={t("login.society")} className="field mt-1" list="societies" value={society} onChange={(e) => setSociety(e.target.value)} /><datalist id="societies">{(LOCALITIES[locality] ?? []).map((s) => <option key={s} value={s} />)}</datalist></label>}
              <p className="text-xs text-muted-foreground">Demo registration does not verify residency. Apartment-only posting is locked.</p>
              {otpSent && (
                <div>
                  <input className="field" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
                  <p className="mt-1 text-xs text-muted-foreground"><span className="demo-tag mr-1">Demo</span>No SMS is sent. Use OTP <b>123456</b>.</p>
                </div>
              )}
              {err && <p className="text-sm text-destructive">{err}</p>}
              <Button variant="ghost" onClick={submit} className="btn w-full py-3">{otpSent ? "Verify & join" : "Send demo OTP"}</Button>
            </div>
          )}
        </div>
        <Link to="/" className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground">← Back to home</Link>
      </div>
    </div>
  );
}
