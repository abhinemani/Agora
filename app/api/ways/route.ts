// The ways one government could buy one thing without its own bid, for the answer on the guided search and the results
// page: GET ?item=&total=&name=&state=&entity=. Public research, the same for every visitor, so no session is read.

import { NextResponse } from "next/server";
import { govSlug, waysFor } from "@/lib/buy-routes";
import { peopleIn } from "@/lib/directory";
import { heldPolicy } from "@/lib/local-rules";
import { stateRule } from "@/lib/state-rules";
import type { EntityType } from "@/lib/types";

export const dynamic = "force-dynamic";
const ENTITIES: EntityType[] = ["municipality", "county", "school_district", "special_district", "state_agency", "higher_education", "tribal"];

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const state = (q.get("state") ?? "").toUpperCase().slice(0, 2);
  const rule = stateRule(state);
  if (!rule) return NextResponse.json({ error: "Pick a state." }, { status: 400 });
  const name = (q.get("name") ?? "").slice(0, 120) || null;
  const entity = ENTITIES.find((e) => e === q.get("entity")) ?? "municipality";
  const total = Number(q.get("total") || NaN);
  const held = heldPolicy(name ? { name, state } : null);
  const { fits, read } = waysFor({ state, name, entity, population: name ? peopleIn({ name, state }) : null }, (q.get("item") ?? "").slice(0, 200), Number.isFinite(total) && total >= 0 ? total : null);
  return NextResponse.json({ fits, read, state: rule.state, page: `/rules/${state.toLowerCase()}${held && read ? `/${govSlug(held.agency)}` : ""}` });
}
