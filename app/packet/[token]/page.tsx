"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { longDate, PacketView } from "@/components/PacketView";
import { MemoFile } from "@/components/MemoFile";
import { post } from "@/components/store";
import { Button, ErrorNote, Loading } from "@/components/ui";
import type { Packet } from "@/lib/packet";

/** A packet someone shared: a frozen, read-only copy, open to whoever holds the link until it expires. */
export default function SharedPacket() {
  const { token } = useParams<{ token: string }>();
  const [shared, setShared] = useState<{ packet: Packet; shared_by: string; shared_at: string; expires_at: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    post<NonNullable<typeof shared>>("/api/act", { action: "sharedPacket", token })
      .then(setShared)
      .catch((e) => setError((e as Error).message));
  }, [token]);
  if (!shared) return error ? <ErrorNote message={error} /> : <Loading label="Opening the packet" />;
  const p = shared.packet;
  return (
    <div className="mx-auto max-w-4xl pb-10">
      <PacketView
        packet={p}
        byline={`Requested ${longDate(p.request.made_at)}${p.made_by ? ` by ${p.made_by}` : ""}. Shared by ${shared.shared_by} on ${longDate(shared.shared_at)}. This read-only copy can be opened until ${longDate(shared.expires_at)}.`}
        tools={
          <>
            {p.map && <MemoFile packet={p} />}
            <Button variant="secondary" onClick={() => window.print()}>Print or save as PDF</Button>
          </>
        }
      />
    </div>
  );
}
