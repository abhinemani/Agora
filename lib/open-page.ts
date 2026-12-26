// Opening a public document from its own site, after the site's robots rules. No model and no cost. A page a site keeps
// from programs isn't opened, and the answer says so, for a person to save. Server only.

import { readBuffer } from "./doc-fetch";
import { allowedBy } from "./rule-watch";

export type Opened = { state: "open"; body: Buffer; pdf: boolean; text: string } | { state: "person" | "error"; why: string };

/** These bar every program (checked by hand; see CLAUDE.md), so not even their robots.txt is asked for. */
const BARRED = ["library.municode.com", "codelibrary.amlegal.com", "aurora.municipal.codes", "phoenix.municipal.codes", "www.oklegislature.gov", "www.pacodeandbulletin.gov", "eagenda.collincountytx.gov", "codes.ohio.gov"];
const AGENT = "Mozilla/5.0 (compatible; AgoraRulesWatch/1.0)";
const LARGEST = 60 * 1024 * 1024;
const get = (url: string) => fetch(url, { headers: { "User-Agent": AGENT }, redirect: "follow", signal: AbortSignal.timeout(45_000) });

const asked = new Map<string, Promise<{ rules: string } | { state: "person" | "error"; why: string }>>();
/** A site's robots.txt, asked for once. */
function robotsOf(host: string) {
  const had = asked.get(host);
  if (had) return had;
  const now = (async () => {
    if (BARRED.includes(host)) return { state: "person" as const, why: "The site doesn't let a program read it." };
    try {
      const r = await get(`https://${host}/robots.txt`);
      // No robots.txt bars nothing. One that can't be read is taken as a no.
      if (r.ok && /text\/plain/.test(r.headers.get("content-type") ?? "")) return { rules: await r.text() };
      if (r.ok || r.status === 404 || r.status === 410) return { rules: "" };
      return { state: "person" as const, why: `Its robots.txt couldn't be read (${r.status}), so nothing was opened.` };
    } catch (e) {
      return { state: "error" as const, why: `The site didn't answer (${(e as Error).message}).` };
    }
  })();
  asked.set(host, now);
  return now;
}

const plain = (html: string) => html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&sect;|&#167;/g, "§").replace(/&amp;/g, "&").replace(/&[lr]dquo;|&quot;/g, '"').replace(/&[lr]squo;|&#39;/g, "'");

export async function openPage(url: string): Promise<Opened> {
  const u = new URL(url);
  const robots = await robotsOf(u.hostname);
  if (!("rules" in robots)) return robots;
  if (!allowedBy(robots.rules, u.pathname + u.search)) return { state: "person", why: "Its robots.txt bars this page." };
  try {
    const r = await get(url);
    if (new URL(r.url).hostname !== u.hostname) return { state: "person", why: "It now sends readers to another site." };
    if (r.status === 404 || r.status === 410) return { state: "person", why: "The page is gone. Look for its new address." };
    if (!r.ok) return { state: "person", why: `The site refused (${r.status}).` };
    if (Number(r.headers.get("content-length") ?? 0) > LARGEST) return { state: "person", why: "The file is too large to open this way." };
    const type = r.headers.get("content-type") ?? "";
    const body = Buffer.from(await r.arrayBuffer());
    const pdf = /pdf/.test(type) || body.subarray(0, 5).toString() === "%PDF-";
    const text = !pdf && /html|text\/plain/.test(type) ? plain(body.toString("utf8")) : (await readBuffer(body, pdf ? "document.pdf" : "document.docx")).map((p) => p.text).join("\n");
    return { state: "open", body, pdf, text };
  } catch (e) {
    return { state: "error", why: (e as Error).message };
  }
}
