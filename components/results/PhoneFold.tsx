"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A part of the answer page that comes after the answer: one line on a phone, opened on demand, and in full on a wide
 * screen. A link to anything inside it opens it. */
export function PhoneFold({ title, note, defaultOpen = false, wide = true, children }: { title: string; note?: string; defaultOpen?: boolean; /** False folds it on a wide screen too. */ wide?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const show = (hash: string) => {
      const at = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!at || !box.current?.contains(at)) return;
      setOpen(true);
      requestAnimationFrame(() => at.scrollIntoView({ block: "start" }));
    };
    show(window.location.hash);
    // A second press on the same link doesn't change the address, so the press is what counts.
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a[href^='#']")?.getAttribute("href");
      if (href) show(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`flex min-h-[52px] w-full items-center gap-4 border border-base-light bg-white px-5 py-3 text-left hover:bg-base-lightest ${wide ? "lg:hidden" : ""}`}>
        <span className="min-w-0 flex-1">
          <span className="block text-body-sm font-bold text-ink">{title}</span>
          {note && <span className="block text-ui-2xs text-base-dark">{note}</span>}
        </span>
        <span className="shrink-0 text-ui-xs font-bold text-primary">{open ? "Hide" : "Show"}</span>
      </button>
      <div ref={box} className={`${open ? "mt-3" : "hidden"} ${wide ? "lg:mt-0 lg:block" : ""}`}>
        {children}
      </div>
    </div>
  );
}
