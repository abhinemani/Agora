"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { wayBack } from "@/lib/way-back";
import { Mark } from "./blueprint";
import { useAuthPrompt, useStore } from "./store";
import { ErrorNote, Loading } from "./ui";

const ROLE_CHOICES = [
  { id: "buyer", label: "I buy things for my agency", as: "a buyer" },
  { id: "procurement", label: "I work in purchasing", as: "purchasing staff" },
  { id: "supplier", label: "I'm a supplier", as: "a supplier" },
] as const;
type RoleId = (typeof ROLE_CHOICES)[number]["id"];

/** The likely answer to "What do you do?", from the page the account is needed on. The form shows it and lets it be changed. */
const likelyRole = (path: string): RoleId => (/^\/(supplier|storefronts)/.test(path) ? "supplier" : /^\/(procurement|solicitations|coops|contracts\/upload)/.test(path) ? "procurement" : "buyer");

// Whether this browser has signed in before, so a returning person gets the sign-in form and a new one gets the sign-up form.
const KNOWN = "agora_has_account";
const isKnown = () => {
  try {
    return localStorage.getItem(KNOWN) === "1";
  } catch {
    return false;
  }
};

const field = "mt-1 w-full text-base font-normal";
const primaryBtn = "inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 text-ui-xs font-bold text-white hover:bg-primary-dark disabled:opacity-60";
const linkBtn = "min-h-[44px] text-ui-xs font-bold text-primary hover:text-primary-dark";

type Mode = "signin" | "signup" | "forgot";
const TITLE: Record<Mode, string> = { signin: "Sign in to Agora", signup: "Create a free account", forgot: "Reset your password" };

/** The form itself: in the dialog, and in place of an account-only page. `reason` finishes "Create a free account to ...". */
function AuthForm({ reason, titleId, page, onDone, onCancel }: { reason: string; titleId: string; page?: boolean; onDone: () => void | Promise<void>; onCancel?: () => void }) {
  const { db, setRole, setWelcome } = useStore();
  const path = usePathname();
  // Someone stopped partway through a step is probably new. Someone who pressed "Sign in" isn't.
  const [mode, setMode] = useState<Mode>(() => (reason && !isKnown() ? "signup" : "signin"));
  const [form, setForm] = useState<{ name: string; email: string; password: string; role: RoleId }>({ name: "", email: "", password: "", role: likelyRole(path) });
  const [show, setShow] = useState(false);
  const [askRole, setAskRole] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => first.current?.focus(), []);

  const agency = db?.session.buyer;
  const go = (m: Mode) => {
    setMode(m);
    setError(null);
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const next = wayBack(window.location.pathname + window.location.search) ?? wayBack(window.location.pathname);
      const res = await fetch("/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: mode, ...form, next }) });
      const json = await res.json();
      if (!res.ok) {
        if (json.exists) setMode("signin");
        throw new Error(json.error ?? "Something went wrong");
      }
      if (mode === "forgot") return setSent(true);
      try {
        localStorage.setItem(KNOWN, "1");
      } catch {}
      if (json.result.created) {
        // Open on the side of Agora the person signed up for.
        setRole(json.result.user.role);
        setWelcome(json.result.emailed ? `Your account is ready. Agora sent a link to ${form.email}. Open it when you can, to confirm the address.` : "Your account is ready.");
      }
      await onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const Title = page ? "h1" : "h2";
  return (
    <>
      <div className="flex items-center gap-3 bg-brand px-5 py-3">
        <Mark className="h-8 w-8" onDark working={busy} />
        <Title id={titleId} className="font-heading text-lg font-bold text-onbrand">
          {sent ? "Check your email" : TITLE[mode]}
        </Title>
      </div>
      {sent ? (
        <div className="space-y-4 px-5 py-5">
          <p className="text-sm text-ink">If there's an Agora account for {form.email}, it has been sent a link to choose a new password. The link lasts one hour.</p>
          <button type="button" onClick={() => (setSent(false), go("signin"))} className={primaryBtn}>
            Back to sign in
          </button>
        </div>
      ) : (
        <form
          className="space-y-3 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {mode === "forgot" ? <p className="text-sm text-ink">Enter the email on the account and Agora will send a link to choose a new password.</p> : reason && <p className="text-sm text-ink">It's needed to {reason}.</p>}
          {mode === "signup" && (
            <label className="block text-sm font-bold text-ink">
              Your name
              <input ref={first} className={field} name="name" value={form.name} autoComplete="name" required maxLength={120} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
          )}
          <label className="block text-sm font-bold text-ink">
            Work email
            <input ref={mode === "signup" ? undefined : first} className={field} name="email" type="email" value={form.email} autoComplete="email" required maxLength={200} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          {mode !== "forgot" && (
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={`${titleId}-password`} className="text-sm font-bold text-ink">
                  Password{mode === "signup" && <span className="font-normal text-base-dark"> (10 characters or more)</span>}
                </label>
                <button type="button" aria-pressed={show} aria-label="Show password" onClick={() => setShow(!show)} className="shrink-0 py-1 text-ui-2xs font-bold text-primary hover:text-primary-dark">
                  {show ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id={`${titleId}-password`}
                className={field}
                name="password"
                type={show ? "text" : "password"}
                value={form.password}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                autoCapitalize="none"
                required
                minLength={mode === "signup" ? 10 : undefined}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          )}
          {mode === "signup" &&
            (askRole ? (
              <fieldset>
                <legend className="text-sm font-bold text-ink">What do you do?</legend>
                {ROLE_CHOICES.map((r) => (
                  <label key={r.id} className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-ink">
                    <input type="radio" name="account-role" checked={form.role === r.id} onChange={() => setForm({ ...form, role: r.id })} className="h-4 w-4 accent-primary" />
                    {r.label}
                  </label>
                ))}
              </fieldset>
            ) : (
              <p className="text-ui-2xs text-base-darker">
                Signing up as {ROLE_CHOICES.find((r) => r.id === form.role)!.as}
                {agency && form.role !== "supplier" ? ` at ${agency.name}, ${agency.state}` : ""}.{" "}
                <button type="button" onClick={() => setAskRole(true)} className="py-1 font-bold text-primary hover:text-primary-dark">
                  Not a match?
                </button>
              </p>
            ))}
          <ErrorNote message={error} />
          <button type="submit" disabled={busy} className={`${primaryBtn} w-full`}>
            {mode === "forgot" ? "Send the link" : `${mode === "signin" ? "Sign in" : "Create account"}${reason ? " and continue" : ""}`}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <button type="button" onClick={() => go(mode === "signin" ? "signup" : "signin")} className={linkBtn}>
              {mode === "signin" ? "Create a free account" : mode === "signup" ? "I have an account" : "Back to sign in"}
            </button>
            {mode === "signin" && (
              <button type="button" onClick={() => go("forgot")} className={linkBtn}>
                Forgot your password?
              </button>
            )}
            {onCancel ? (
              <button type="button" onClick={onCancel} className={linkBtn}>
                Not now
              </button>
            ) : (
              <Link href="/" className={`inline-flex items-center ${linkBtn}`}>
                Back to search
              </Link>
            )}
          </div>
        </form>
      )}
    </>
  );
}

/** Sign in or create an account. Opens over the page when a step needs one, then lets that step carry on. */
export function AuthDialog() {
  const { prompt, finish } = useAuthPrompt();
  useEffect(() => {
    if (!prompt) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && void finish(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [prompt, finish]);

  if (!prompt) return <Welcome />;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(15,30,56,0.55)] p-4" onMouseDown={(e) => e.target === e.currentTarget && void finish(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="auth-title" className="w-full max-w-md border border-primary-darker bg-white shadow-3">
        <AuthForm reason={prompt.reason} titleId="auth-title" onDone={() => finish(true)} onCancel={() => void finish(false)} />
      </div>
    </div>
  );
}

/** Says the account is ready without stopping the step it was made for. The account menu keeps the "confirm your email" link. */
function Welcome() {
  const { welcome, setWelcome } = useStore();
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-16 z-40 flex justify-center px-4 sm:bottom-4">
      {welcome && (
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 border border-primary-darker border-l-8 border-l-success bg-white py-1 pl-4 pr-2 text-ui-2xs text-ink shadow-3">
          <span className="min-w-0 flex-1 break-words py-1">{welcome}</span>
          <button type="button" onClick={() => setWelcome(null)} className="min-h-[44px] shrink-0 px-2 font-bold text-primary hover:text-primary-dark">
            Close
          </button>
        </div>
      )}
    </div>
  );
}

/** Parts of Agora that keep records for a person or an agency, so they need an account. Everything else is open. */
const ACCOUNT_PATHS: [RegExp, string][] = [
  [/^\/checkout/, "check out"],
  [/^\/orders/, "see your orders"],
  [/^\/procurement/, "use the purchasing pages"],
  [/^\/supplier/, "manage a supplier profile"],
  [/^\/contracts\/upload/, "upload a contract"],
  [/^\/solicitations/, "work on solicitations"],
  [/^\/coops/, "manage co-op member lists"],
  [/^\/admin/, "manage the site"],
];

/** The sign-up form in place of an account-only page, which opens by itself once they're in. */
export function AccountGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { db, user, refresh } = useStore();
  const need = ACCOUNT_PATHS.find(([re]) => re.test(path));
  if (!need || user) return <>{children}</>;
  if (!db) return <Loading />;
  return (
    <div className="mx-auto max-w-md border border-primary-darker bg-white">
      <AuthForm key={need[1]} page reason={need[1]} titleId="gate-title" onDone={refresh} />
    </div>
  );
}
