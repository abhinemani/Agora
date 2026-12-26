"use client";

import Link from "next/link";
import { cartAgency, draftCart } from "@/lib/orders";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Role } from "@/lib/types";
import { BuyerPicker } from "./BuyerPicker";
import { Bars, Cart, Close, Menu } from "./icons";
import { Logo } from "./Logo";
import { useStore } from "./store";
import { compact } from "./ui";

const ROLES: { id: Role; label: string; person: string; initials: string; home: string }[] = [
  { id: "buyer", label: "Buyer", person: "Agency staff searching for what they need", initials: "B", home: "/" },
  { id: "procurement", label: "Procurement", person: "Marcus Reyes, City of Riverbend purchasing", initials: "MR", home: "/procurement" },
  { id: "supplier", label: "Supplier", person: "Ana Ruiz, Riverside Office Supply", initials: "AR", home: "/supplier" },
];

const NAV: Record<Role, { href: string; label: string }[]> = {
  buyer: [
    // Five on purpose: one place to start, and the rules a purchase has to meet. The shopper tools, programs, storefronts and city marketplaces are in the footer.
    { href: "/", label: "Buy" },
    { href: "/requests", label: "My requests" },
    { href: "/contracts", label: "Contracts" },
    { href: "/browse", label: "Browse" },
    { href: "/what-can-i-buy", label: "What can I buy?" },
  ],
  procurement: [
    { href: "/procurement", label: "Approvals" },
    { href: "/procurement/orders", label: "Orders" },
    { href: "/procurement/setup", label: "Setup" },
    { href: "/procurement/spend", label: "Spend" },
    { href: "/solicitations", label: "Solicitations" },
    { href: "/contracts", label: "Contracts" },
  ],
  supplier: [
    { href: "/supplier", label: "Profile" },
    { href: "/supplier?tab=contracts", label: "Contracts" },
    { href: "/contracts/upload?as=supplier", label: "Upload" },
  ],
};

export function Header() {
  const { db, role, setRole, setLedgerOpen, fresh, user, askToSignIn, signOut } = useStore();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // Phones get the nav behind a menu button; it closes whenever the page changes.
  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => setNavOpen(false), [path, role]);
  const [picking, setPicking] = useState(false);
  const [resent, setResent] = useState<string | null>(null);
  // Appearance: follow the system, or a saved Light or Dark choice (applied early by the script in layout.tsx).
  const [appearance, setAppearance] = useState<"system" | "light" | "dark">("system");
  useEffect(() => {
    try {
      const t = localStorage.getItem("theme");
      if (t === "light" || t === "dark") setAppearance(t);
    } catch {}
  }, []);
  const chooseAppearance = (a: "system" | "light" | "dark") => {
    setAppearance(a);
    try {
      if (a === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", a);
    } catch {}
    if (a === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = a;
  };
  // A light shadow under the header once content scrolls beneath it.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const buyer = db?.session.buyer;
  const menu = useRef<HTMLDivElement>(null);
  const total = db?.revenue.reduce((n, e) => n + e.amount, 0) ?? 0;
  const cart = db ? draftCart(db) : undefined;
  const cartCount = cart?.lines.reduce((n, l) => n + 1, 0) ?? 0;
  const cartWaiting = db ? db.carts.filter((c) => c.agency === cartAgency(db) && c.status === "pending").length : 0;
  const current = ROLES.find((r) => r.id === role)!;
  const isActive = (href: string) => {
    const base = href.split("?")[0];
    return base === "/" ? path === "/" : path === base && !href.includes("?");
  };

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => menu.current && !menu.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <header className={`sticky top-0 z-30 border-b border-base-lighter bg-white ${scrolled ? "shadow-1" : ""}`}>
      <div aria-hidden className="bp-ruler" />
      <div className="mx-auto flex h-16 max-w-6xl md:h-20 items-stretch gap-2 px-4 sm:gap-8">
        <Link href={current.home} className="flex items-center no-underline" aria-label="Agora home">
          <Logo />
        </Link>
        <nav className="hidden min-w-0 items-stretch gap-1 overflow-x-auto sm:gap-2 md:flex" aria-label="Main">
          {NAV[role].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={`flex shrink-0 items-center border-b-4 px-2 pt-1 text-ui-xs font-bold no-underline hover:text-primary sm:px-3 ${isActive(n.href) ? "border-primary text-primary" : "border-transparent text-base-dark"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          {db && !user && (
            <button type="button" onClick={() => askToSignIn()} className="hidden min-h-[40px] shrink-0 px-2 sm:block text-ui-xs font-bold text-primary hover:text-primary-dark">
              Sign in
            </button>
          )}


        <Link
          href="/cart"
          className="relative flex shrink-0 items-center gap-2 px-2 text-ui-xs font-bold text-base-dark no-underline hover:text-primary"
          aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}${cartWaiting ? `, ${cartWaiting} waiting on approval` : ""}`}
        >
          <span className="relative">
            <Cart className="h-6 w-6" />
            {cartCount > 0 && (
              <span key={cartCount} className="cart-bump absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-secondary px-1 text-ui-3xs font-bold tabular-nums text-white">
                {cartCount}
              </span>
            )}
            {cartWaiting > 0 && !cartCount && <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden />}
          </span>
          <span className="hidden sm:inline">Cart</span>
        </Link>

        <div ref={menu} className="relative flex shrink-0 items-center">
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-haspopup="menu"
            className="flex h-10 items-center gap-2 rounded-md py-1 pl-1 pr-2 text-ui-xs font-bold text-ink shadow-[inset_0_0_0_1px_theme(colors.base.light)] hover:shadow-[inset_0_0_0_1px_theme(colors.base.dark)]"
          >
            <span className="relative grid h-8 w-8 place-items-center rounded-sm bg-primary-lighter text-ui-2xs font-bold text-primary-darker">
              {current.initials}
              {fresh > 0 && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-secondary" aria-label={`${fresh} new revenue events`} />}
            </span>
            <span className="hidden sm:inline">{current.label}</span>
            <Menu className="h-5 w-5 text-base-dark" />
          </button>

          {open && (
            <div role="menu" className="absolute right-0 top-full mt-1 w-72 overflow-hidden border border-base-lighter bg-white py-2 text-ink shadow-3">
              <div className="mb-2 border-b border-base-lighter px-4 pb-3 pt-2">
                {user ? (
                  <>
                    <div className="text-ui-xs font-bold">{user.name}</div>
                    <div className="truncate text-ui-3xs text-base-dark">{user.email}</div>
                    {!user.verified && (
                      <div className="mt-1 text-ui-3xs text-base-dark">
                        Email not confirmed yet.{" "}
                        <button
                          onClick={async () => {
                            const res = await fetch("/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: "resend" }) });
                            const sent = res.ok && (await res.json()).result?.sent;
                            setResent(sent ? "Sent. Check your inbox." : "Couldn't send just now. Try again later.");
                          }}
                          className="font-bold text-primary hover:text-primary-dark"
                        >
                          Send the link again
                        </button>
                        {resent && <span className="block">{resent}</span>}
                      </div>
                    )}
                    <button
                      role="menuitem"
                      onClick={() => {
                        setOpen(false);
                        void signOut();
                      }}
                      className="mt-1 min-h-[36px] text-ui-xs font-bold text-primary hover:text-primary-dark"
                    >
                      Sign out
                    </button>
                    <DeleteAccount onDone={() => setOpen(false)} />
                  </>
                ) : (
                  <>
                    <div className="text-ui-3xs text-base-dark">Searching is open to everyone. An account keeps your carts and orders.</div>
                    <button
                      role="menuitem"
                      onClick={() => {
                        setOpen(false);
                        askToSignIn();
                      }}
                      className="mt-1 min-h-[36px] text-ui-xs font-bold text-primary hover:text-primary-dark"
                    >
                      Sign in or create an account
                    </button>
                  </>
                )}
              </div>
              <div className="px-4 pb-1 pt-2 eyebrow text-base-dark">View the demo as</div>
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  role="menuitemradio"
                  aria-checked={role === r.id}
                  onClick={() => {
                    setRole(r.id);
                    setOpen(false);
                    router.push(r.home);
                  }}
                  className={`flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left hover:bg-base-lightest ${role === r.id ? "bg-primary-lighter" : ""}`}
                >
                  <span className={`grid h-8 w-8 place-items-center rounded-sm text-ui-2xs font-bold ${role === r.id ? "bg-primary text-white" : "bg-primary-lighter text-primary-darker"}`}>
                    {r.initials}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-ui-xs font-bold">{r.label}</span>
                    <span className="block truncate text-ui-3xs text-base-dark">{r.person}</span>
                  </span>
                </button>
              ))}
              <div className="mt-2 border-t border-base-lighter pt-2">
                <button
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    setPicking(true);
                  }}
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left text-ui-xs text-ink hover:bg-base-lightest"
                >
                  Your agency
                  <span className="truncate text-ui-3xs text-base-dark">{buyer ? `${buyer.name}, ${buyer.state}` : "Any agency"}</span>
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    setLedgerOpen(true);
                  }}
                  className="flex min-h-12 w-full items-center justify-between px-4 py-2 text-ui-xs text-ink hover:bg-base-lightest"
                >
                  Sovra revenue
                  <span className="tabular-nums text-base-dark">{compact(total)}</span>
                </button>
                <Link role="menuitem" href="/guide" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs text-ink no-underline hover:bg-base-lightest">
                  Guide
                </Link>
                <Link role="menuitem" href="/model" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs text-ink no-underline hover:bg-base-lightest">
                  How Agora earns
                </Link>
                <Link role="menuitem" href="/coops" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs text-ink no-underline hover:bg-base-lightest">
                  Co-op member lists
                </Link>
                <Link role="menuitem" href="/data" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs text-ink no-underline hover:bg-base-lightest">
                  All the data
                </Link>
                <Link role="menuitem" href="/data/coops" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs text-ink no-underline hover:bg-base-lightest">
                  Co-op data
                </Link>
                <Link role="menuitem" href="/quality" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs text-ink no-underline hover:bg-base-lightest">
                  AI quality
                </Link>
                {user?.admin && (
                  <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs font-bold text-ink no-underline hover:bg-base-lightest">
                    Site admin
                  </Link>
                )}
                <Link role="menuitem" href="/coops/price-lists" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 text-ui-xs text-ink no-underline hover:bg-base-lightest">
                  Price-list queue
                </Link>
                <div className="flex min-h-12 items-center justify-between gap-3 px-4 text-ui-xs text-ink">
                  <span>Appearance</span>
                  <span className="flex" role="radiogroup" aria-label="Appearance">
                    {(["system", "light", "dark"] as const).map((a, i) => (
                      <button
                        key={a}
                        role="radio"
                        aria-checked={appearance === a}
                        onClick={() => chooseAppearance(a)}
                        className={`px-2.5 py-1 text-ui-3xs capitalize ${i ? "-ml-px" : ""} border ${appearance === a ? "relative z-10 border-primary bg-primary text-white" : "border-base-light text-ink hover:bg-base-lightest"}`}
                      >
                        {a}
                      </button>
                    ))}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setNavOpen(!navOpen)}
          aria-expanded={navOpen}
          aria-controls="mobile-nav"
          aria-label={navOpen ? "Close menu" : "Open menu"}
          className="grid h-11 w-11 shrink-0 place-items-center text-ink hover:text-primary md:hidden"
        >
          {navOpen ? <Close className="h-6 w-6" /> : <Bars className="h-6 w-6" />}
        </button>
        </div>
      </div>
      {navOpen && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-base-lighter bg-white md:hidden">
          <ul className="mx-auto max-w-6xl py-1">
            {NAV[role].map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  onClick={() => setNavOpen(false)}
                  className={`flex min-h-12 items-center gap-3 px-4 text-ui-xs font-bold no-underline ${isActive(n.href) ? "bg-primary-lighter/60 text-primary" : "text-ink hover:bg-base-lightest"}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {picking && (
        <div className="border-t border-line bg-page py-4">
          <div className="mx-auto max-w-6xl px-4">
            <BuyerPicker onDone={() => setPicking(false)} onClose={() => setPicking(false)} />
          </div>
        </div>
      )}
    </header>
  );
}

/** Delete the signed-in account, after the password is given again. Orders and published contracts stay with the agency. */
function DeleteAccount({ onDone }: { onDone: () => void }) {
  const { refresh } = useStore();
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} className="block min-h-[36px] text-ui-3xs text-base-dark underline hover:text-ink">
        Delete this account
      </button>
    );
  return (
    <form
      className="mt-1 space-y-1.5 border-t border-base-lighter pt-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        const res = await fetch("/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: "delete", password }) });
        if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? "Couldn't delete the account. Try again.");
        onDone();
        await refresh();
      }}
    >
      <label className="block text-ui-3xs text-base-dark">
        Enter your password to delete this account. Orders and published contracts stay with the agency.
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="mt-1 w-full !py-1 text-sm" />
      </label>
      {error && <div className="text-ui-3xs text-error-dark">{error}</div>}
      <div className="flex gap-3">
        <button type="submit" disabled={!password} className="min-h-[36px] text-ui-xs font-bold text-error-dark disabled:opacity-60">
          Delete account
        </button>
        <button type="button" onClick={() => setAsking(false)} className="min-h-[36px] text-ui-xs font-bold text-primary">
          Cancel
        </button>
      </div>
    </form>
  );
}
