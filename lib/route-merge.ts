// How new records join seed/rules/routes.json (scripts/import-routes.ts). Merged by record id: a new record takes the
// place of the one with its id, everything else is kept as it was, and nothing leaves unless a person lists it with a
// reason. No document or file is read here, so the merge can be tested on its own.

export interface Note {
  state: string;
  gov: string | null;
  text: string;
}
/** What a person takes out, each with why: records by id, and "not read" notes by their state and exact words. */
export interface Removals {
  routes?: Record<string, string>;
  missing?: { state: string; text: string; why: string }[];
}
interface Held<R> {
  routes: R[];
  missing: Note[];
}

const noteKey = (m: { state: string; text: string }) => `${m.state} ${m.text}`;
const byState = <T extends { state: string }>(xs: T[]) => [...xs].sort((a, b) => a.state.localeCompare(b.state));

export function mergeRoutes<R extends { id: string; state: string }>(had: Held<R>, now: Held<R>, gone: Removals = {}) {
  const problems: string[] = [];
  const fresh = new Map(now.routes.map((r) => [r.id, r]));
  const drop = gone.routes ?? {};
  const old = new Map(had.routes.map((r) => [r.id, r]));
  for (const [id, why] of Object.entries(drop)) {
    if (!old.has(id)) problems.push(`${id}: listed for removal, but there is no such record`);
    if (fresh.has(id)) problems.push(`${id}: both added and removed`);
    if (!why.trim()) problems.push(`${id}: removed without a reason`);
  }
  for (const r of now.routes) if (old.has(r.id) && old.get(r.id)!.state !== r.state) problems.push(`${r.id}: already used by ${old.get(r.id)!.state}`);

  const notes = new Set(had.missing.map(noteKey));
  const cut = new Set((gone.missing ?? []).map(noteKey));
  for (const m of gone.missing ?? []) {
    if (!notes.has(noteKey(m))) problems.push(`${m.state}: no such note to remove: ${m.text.slice(0, 80)}`);
    if (!m.why.trim()) problems.push(`${m.state}: note removed without a reason: ${m.text.slice(0, 80)}`);
  }
  const added = now.routes.filter((r) => !old.has(r.id));
  const newNotes = now.missing.filter((m, i) => !notes.has(noteKey(m)) && now.missing.findIndex((x) => noteKey(x) === noteKey(m)) === i);
  return {
    problems,
    routes: byState([...had.routes.filter((r) => !(r.id in drop)).map((r) => fresh.get(r.id) ?? r), ...added]),
    missing: byState([...had.missing.filter((m) => !cut.has(noteKey(m))), ...newNotes]),
    added: added.map((r) => r.id),
    replaced: now.routes.filter((r) => old.has(r.id)).map((r) => r.id),
    removed: Object.keys(drop),
    notes: { added: newNotes.length, removed: cut.size },
  };
}
