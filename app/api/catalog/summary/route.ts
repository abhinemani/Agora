// What Agora holds, for the counts on the home page and in the footer (the catalog stays on the server). Contracts are
// counted as the explorer counts them, for this visitor's agency; the rest is the catalog's own size.
import { NextResponse } from "next/server";
import { catalogBrowseCategories, catalogTotals } from "@/lib/catalog";
import { searchableContracts } from "@/lib/contracts";
import { getDb } from "@/lib/db";
import { withSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const GET = withSession(async () => {
  const db = getDb();
  return NextResponse.json({ ...catalogTotals(), contracts: searchableContracts(db, db.session.buyer), categories: catalogBrowseCategories().map(({ name, products }) => ({ name, products })) });
}, { readOnly: true });
