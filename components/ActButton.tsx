"use client";

import { useState } from "react";
import { useStore } from "./store";
import { Button, ErrorNote } from "./ui";

/** A button that runs one action and says why when the server turns it down. */
export function ActButton({ action, args, children, variant }: { action: string; args: Record<string, unknown>; children: React.ReactNode; variant?: React.ComponentProps<typeof Button>["variant"] }) {
  const { act } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      await act(action, args);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="max-w-sm space-y-2">
      <Button variant={variant} disabled={busy} onClick={run}>
        {children}
      </Button>
      <ErrorNote message={error} />
    </div>
  );
}
