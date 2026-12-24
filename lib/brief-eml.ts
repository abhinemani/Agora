// The email and its document as one draft file (.eml), made in the person's browser. "X-Unsent" asks the mail app to
// open it as a draft to be sent, not as a message received. It names no sender and no recipient. Nothing leaves Agora.

import type { BriefEmail } from "./brief";

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function base64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const wrapped = (bytes: Uint8Array) => base64(bytes).replace(/.{76}(?=.)/g, "$&\r\n");
const utf8 = (s: string) => new TextEncoder().encode(s);

/** A subject line any mail app can read. Long or accented ones go in encoded words, split between characters. */
function subjectLine(text: string): string {
  const s = text.replace(/\s+/g, " ").trim();
  if (/^[\x20-\x7e]{0,60}$/.test(s) && !s.includes("=?")) return s;
  const words: string[] = [];
  let run = "";
  for (const ch of s) {
    if (utf8(run + ch).length > 42) words.push(run), (run = "");
    run += ch;
  }
  if (run) words.push(run);
  return words.map((w) => `=?UTF-8?B?${base64(utf8(w))}?=`).join("\r\n ");
}

export function draftEml(email: BriefEmail, file: { name: string; data: Uint8Array }): string {
  const line = "agora-brief-7f3a1c9e";
  return [
    `Subject: ${subjectLine(email.subject)}`,
    "X-Unsent: 1",
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${line}"`,
    "",
    `--${line}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapped(utf8(email.body.replace(/\r?\n/g, "\r\n"))),
    `--${line}`,
    `Content-Type: ${DOCX};\r\n name="${file.name}"`,
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment;\r\n filename="${file.name}"`,
    "",
    wrapped(file.data),
    `--${line}--`,
    "",
  ].join("\r\n");
}
