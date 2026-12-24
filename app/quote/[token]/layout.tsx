import type { Metadata } from "next";
import type { ReactNode } from "react";

// A supplier's private link: kept out of search engines, and out of the address other sites are told people came from.
export const metadata: Metadata = { title: "Quote request | Agora", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function QuoteLayout({ children }: { children: ReactNode }) {
  return children;
}
