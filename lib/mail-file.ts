// A saved email read into its words and its attachments: .eml (any mail app) and .msg (Outlook). Only what a reader
// would see is taken: who wrote it, when, the subject, the message and the files. Server-only.

import * as XLSX from "xlsx";

export interface MailFile {
  text: string;
  attachments: { name: string; data: Buffer }[];
}

const decode = (b: Buffer, charset = "utf-8") => {
  try {
    return new TextDecoder(charset).decode(b);
  } catch {
    return b.toString("utf8");
  }
};
const quotedPrintable = (s: string) => Buffer.from(s.replace(/=\r?\n/g, "").replace(/=([0-9a-f]{2})/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16))), "latin1");
/** "=?UTF-8?B?...?=" words in a header. */
const header = (s: string) =>
  s.replace(/\?=\s+=\?/g, "?==?").replace(/=\?([^?*]+)(?:\*[^?]*)?\?([bq])\?([^?]*)\?=/gi, (_, charset: string, how: string, body: string) => decode(/b/i.test(how) ? Buffer.from(body, "base64") : quotedPrintable(body.replace(/_/g, " ")), charset));
const htmlText = (s: string) =>
  s
    .replace(/<(style|script|head)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, "\n")
    .replace(/<\/t[dh]>/gi, "\t")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (all, n: string) => (Number(n) < 0x110000 ? String.fromCodePoint(Number(n)) : all))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\n\s*\n\s*/g, "\n\n")
    .trim();
const letter = (parts: { from?: string; sent?: string; subject?: string; body: string }) =>
  [parts.from && `From: ${parts.from}`, parts.sent && `Sent: ${parts.sent}`, parts.subject && `Subject: ${parts.subject}`, "", parts.body].filter((x) => x !== undefined).join("\n").trim();

interface Part {
  head: Map<string, string>;
  body: string;
}
/** Split on the first blank line. `raw` holds one character per byte. */
function part(raw: string): Part {
  const at = raw.search(/\r?\n\r?\n/);
  const top = at < 0 ? raw : raw.slice(0, at);
  const head = new Map<string, string>();
  for (const l of top.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/)) {
    const m = l.match(/^([\w-]+):\s*(.*)$/);
    if (m && !head.has(m[1].toLowerCase())) head.set(m[1].toLowerCase(), m[2]);
  }
  return { head, body: at < 0 ? "" : raw.slice(at).replace(/^\r?\n\r?\n/, "") };
}
const param = (h: string | undefined, name: string) => h?.match(new RegExp(`\\b${name}\\*?=(?:"([^"]*)"|([^;\\s]+))`, "i"))?.slice(1).find((x) => x !== undefined);

export function readEml(buffer: Buffer): MailFile {
  const top = part(buffer.toString("latin1"));
  const plain: string[] = [];
  const html: string[] = [];
  const attachments: MailFile["attachments"] = [];
  const walk = (p: Part, depth: number) => {
    const type = p.head.get("content-type") ?? "text/plain";
    const boundary = param(type, "boundary");
    if (/^multipart\//i.test(type) && boundary && depth < 8) {
      for (const piece of `\n${p.body}`.split(`\n--${boundary}`).slice(1)) if (!piece.startsWith("--")) walk(part(piece.replace(/^[^\n]*\n/, "").replace(/\r$/, "")), depth + 1);
      return;
    }
    const how = p.head.get("content-transfer-encoding") ?? "";
    const data = /base64/i.test(how) ? Buffer.from(p.body, "base64") : /quoted-printable/i.test(how) ? quotedPrintable(p.body) : Buffer.from(p.body, "latin1");
    const disposition = p.head.get("content-disposition") ?? "";
    const name = param(disposition, "filename") ?? param(type, "name");
    // A picture with a content id is part of the message's layout, usually a signature's logo.
    if (name && /^image\//i.test(type) && (p.head.has("content-id") || /^inline/i.test(disposition))) return;
    if (name) attachments.push({ name: header(name), data });
    else if (/^text\/html/i.test(type)) html.push(htmlText(decode(data, param(type, "charset"))));
    else if (/^text\//i.test(type)) plain.push(decode(data, param(type, "charset")));
  };
  walk(top, 0);
  const h = (k: string) => (top.head.has(k) ? header(top.head.get(k)!) : undefined);
  const body = plain.join("\n").trim() || html.join("\n").trim();
  return { text: letter({ from: h("from"), sent: h("date"), subject: h("subject"), body }), attachments };
}

/** Outlook's own format: a compound file whose streams are named for the property they hold. */
export function readMsg(buffer: Buffer): MailFile {
  const file = XLSX.CFB.read(buffer, { type: "buffer" });
  const streams = new Map<string, Buffer>();
  file.FullPaths.forEach((path: string, i: number) => {
    const content = file.FileIndex[i].content;
    if (content && file.FileIndex[i].size) streams.set(path.replace(/^[^/]*\//, "").toLowerCase(), Buffer.from(content as Uint8Array));
  });
  // Each text property is stored as UTF-16 (001F) or in the sender's code page (001E).
  const prop = (id: string, under = "") => {
    const wide = streams.get(`${under}__substg1.0_${id}001f`);
    if (wide) return wide.toString("utf16le").replace(/\0+$/, "");
    const narrow = streams.get(`${under}__substg1.0_${id}001e`);
    return narrow ? decode(narrow, "windows-1252").replace(/\0+$/, "") : undefined;
  };
  const html = streams.get("__substg1.0_10130102");
  const body = prop("1000")?.trim() || (html ? htmlText(decode(html)) : "");
  const attachments: MailFile["attachments"] = [];
  for (const dir of new Set([...streams.keys()].map((k) => k.match(/^__attach_version1\.0_[^/]+\//)?.[0]).filter((d): d is string => Boolean(d)))) {
    const data = streams.get(`${dir}__substg1.0_37010102`);
    const name = prop("3707", dir) ?? prop("3704", dir);
    if (data && name && !(prop("3712", dir) && /\.(png|jpe?g|gif|bmp)$/i.test(name))) attachments.push({ name, data });
  }
  return { text: letter({ from: prop("0c1a"), subject: prop("0037"), body }), attachments };
}
