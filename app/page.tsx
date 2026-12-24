import type { Metadata } from "next";
import { Home } from "@/components/Home";
import { getDb } from "@/lib/db";
import { fromSearch } from "@/lib/front-door";
import { homeStory } from "@/lib/story";
import { heldTotals } from "@/lib/totals";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The home page, sent whole by the server so search engines, link previews and slow connections get the words and not a spinner. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const asked = Object.entries(await searchParams).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : []));
  return <Home asked={fromSearch(new URLSearchParams(asked).toString()) !== null} held={heldTotals()} story={homeStory(getDb())} />;
}
