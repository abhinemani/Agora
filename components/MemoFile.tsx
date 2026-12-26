"use client";

import { useEffect, useState } from "react";
import { memoOf } from "@/lib/memo";
import type { Packet } from "@/lib/packet";
import { Button } from "./ui";

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The memo and its attachments as a Word file, or in an email: the share menu on a phone, a draft file elsewhere. */
export function MemoFile({ packet: p, drafts, example = false }: { packet: Packet; drafts?: Record<string, string>; example?: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [shares, setShares] = useState(false);
  useEffect(() => {
    const probe = new File(["x"], "x.docx", { type: DOCX });
    setShares((window.matchMedia("(pointer: coarse)").matches || /Mac/.test(navigator.platform)) && Boolean(navigator.canShare?.({ files: [probe] })));
    // Loaded ahead, so the share menu opens while the press still counts as one.
    void import("@/lib/memo-docx");
  }, []);
  const make = async (how: "word" | "email") => {
    setBusy(how);
    setProblem(null);
    try {
      const { memoBlob, memoFilename } = await import("@/lib/memo-docx");
      const name = memoFilename(p);
      const file = new File([await memoBlob(p, drafts, example)], name, { type: DOCX });
      if (how === "word") return save(file, name);
      const m = memoOf(p);
      const email = { subject: m.record ? `Purchase record: ${m.title}` : `Decision needed: ${m.title}`, body: ["Hello,", "", m.ask, m.why, "", m.record ? "The record is attached, with the rule that allows it." : "The memo is attached, with the rules, the options and what isn't known yet.", "", "Thank you,", p.made_by ?? p.request.details?.from ?? "[Your name]"].join("\n") };
      if (shares) return await navigator.share({ files: [file], title: email.subject, text: email.body });
      const { draftEml } = await import("@/lib/brief-eml");
      save(new Blob([draftEml(email, { name, data: new Uint8Array(await file.arrayBuffer()) })], { type: "message/rfc822" }), name.replace(/docx$/, "eml"));
    } catch (e) {
      if ((e as Error).name !== "AbortError") setProblem("The file couldn't be made. Try again, or print the page.");
    } finally {
      setBusy(null);
    }
  };
  return (
    <>
      {!example && (
        <Button disabled={busy !== null} onClick={() => make("email")}>
          {busy === "email" ? "Attaching it" : memoOf(p).record ? "Email the record" : "Email the memo"}
        </Button>
      )}
      <Button variant="secondary" disabled={busy !== null} onClick={() => make("word")}>
        {busy === "word" ? "Making the file" : "Download for Word"}
      </Button>
      {problem && <span role="alert" className="text-ui-2xs text-error-darker">{problem}</span>}
    </>
  );
}
