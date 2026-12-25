"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Feedback } from "@/components/Feedback";
import { DraftText, longDate, PacketView } from "@/components/PacketView";
import { DetailsForm } from "@/components/Memo";
import { MemoFile } from "@/components/MemoFile";
import { PurchasingForm } from "@/components/PurchasingReview";
import { useStore } from "@/components/store";
import { AgreementForm } from "@/components/Agreement";
import { Button, ErrorNote, LinkButton, Loading } from "@/components/ui";
import type { Packet } from "@/lib/packet";
import type { Paperwork, PaperworkKind } from "@/lib/paperwork";

/** One purchase, ready to hand over: printed, or shared by a read-only link. */
export default function PacketPage() {
  const { id } = useParams<{ id: string }>();
  const { db, act, llm, role } = useStore();
  const [packet, setPacket] = useState<Packet | null>(null);
  const [text, setText] = useState<Record<string, string>>({});
  const [worded, setWorded] = useState<Record<string, string | undefined>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [link, setLink] = useState<{ url: string; until: string } | null>(null);
  const mine = Boolean(db?.requests.some((r) => r.id === id));
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = Boolean(db);

  const load = useCallback(async () => {
    try {
      const p = await act<Packet>("purchasePacket", { requestId: id });
      setPacket(p);
      setText(Object.fromEntries(p.drafts.map((d) => [d.kind, d.text])));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [act, id]);
  const buyer = db?.session.buyer?.name ?? "";
  useEffect(() => {
    if (ready) void load();
  }, [ready, buyer, load]);

  // A link to one document, or to the form that sends it, lands there once the packet has loaded.
  const loaded = Boolean(packet);
  useEffect(() => {
    if (loaded && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };
  const share = () =>
    run("share", async () => {
      const s = await act<{ token: string; expires_at: string }>("sharePacket", { requestId: id, drafts: Object.entries(text).map(([kind, t]) => ({ kind, text: t })) });
      setLink({ url: `${window.location.origin}/packet/${s.token}`, until: s.expires_at });
    });
  const tidy = (kind: PaperworkKind) =>
    run(kind, async () => {
      const d = await act<Paperwork>("draftPaperwork", { requestId: id, kind });
      setText((t) => ({ ...t, [kind]: d.text }));
      setWorded((w) => ({ ...w, [kind]: d.log_id }));
    });

  if (!packet) return error ? <ErrorNote message={error} /> : <Loading label="Putting the packet together" />;
  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10">
      <Link href={`/request/${id}`} className="text-sm text-base-darker hover:text-ink print:hidden">
        ← Back to the request
      </Link>
      <PacketView
        packet={packet}
        details={mine && !packet.purchasing?.decision ? <DetailsForm key={packet.request.id} packet={packet} onDone={load} /> : undefined}
        review={
          <>
            {packet.agreement && !packet.agreement.on_file && role === "procurement" && <AgreementForm requestId={id} coop={packet.agreement.coop} onDone={() => void load()} />}
            <PurchasingForm requestId={id} mine={mine} funding={packet.request.funding} review={packet.purchasing} onDone={() => void load()} />
          </>
        }
        byline={`Requested ${longDate(packet.request.made_at)}${packet.made_by ? ` by ${packet.made_by}` : ""}.`}
        tools={
          <>
            <MemoFile packet={packet} drafts={text} />
            <Button variant="secondary" onClick={() => window.print()}>Print or save as PDF</Button>
            {mine && (packet.verdict.kind === "quotes" || packet.quotes) && (
              <LinkButton variant="secondary" href={`/request/${id}/quotes`}>
                {packet.quotes ? "See the quotes" : "Ask for quotes"}
              </LinkButton>
            )}
            <Button variant="secondary" disabled={busy !== null} onClick={share}>
              {busy === "share" ? "Making the link" : link ? "Make a new link" : "Share by link"}
            </Button>
            {link && (
              <span role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-2xs text-ink">
                <a href={link.url} data-share className="break-all font-bold text-primary underline">
                  {link.url}
                </a>
                <button
                  type="button"
                  className="min-h-[32px] font-bold text-primary"
                  onClick={async () => {
                    await navigator.clipboard.writeText(link.url).catch(() => undefined);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <span className="text-base-darker">Anyone with it can read this copy until {longDate(link.until)}. No account needed.</span>
              </span>
            )}
          </>
        }
        drafts={
          <>
            {packet.drafts.filter((d) => d.kind !== "memo").map((d) => (
              <div key={d.kind} id={`draft-${d.kind}`} className="scroll-mt-24">
                {editing === d.kind ? (
                  <div className="mb-2 border border-primary-darker bg-white px-4 py-3">
                    <label htmlFor={`edit-${d.kind}`} className="mb-2 block text-sm font-bold text-ink">
                      Draft: {d.label}
                    </label>
                    <textarea id={`edit-${d.kind}`} rows={18} value={text[d.kind]} onChange={(e) => setText((t) => ({ ...t, [d.kind]: e.target.value }))} className="w-full text-ui-xs leading-relaxed" />
                  </div>
                ) : (
                  <DraftText title={d.label} text={text[d.kind] ?? d.text} />
                )}
                <div className="-mt-3 mb-5 flex flex-wrap items-center gap-x-5 text-ui-2xs print:hidden">
                  <button type="button" onClick={() => setEditing(editing === d.kind ? null : d.kind)} className="min-h-[40px] font-bold text-primary">
                    {editing === d.kind ? "Done editing" : "Edit"}
                  </button>
                  {llm && mine && (
                    <button type="button" disabled={busy !== null} onClick={() => tidy(d.kind)} className="min-h-[40px] font-bold text-primary disabled:opacity-60">
                      {busy === d.kind ? "Rewording" : "Reword with AI"}
                    </button>
                  )}
                  <span className="text-base-dark">{worded[d.kind] ? "A draft worded by AI. Its figures and contract numbers were checked against the request." : "Filled in from the request by rules."}</span>
                  <Feedback key={worded[d.kind]} id={worded[d.kind]} />
                </div>
              </div>
            ))}
          </>
        }
      />
      <ErrorNote message={error} />
    </div>
  );
}
