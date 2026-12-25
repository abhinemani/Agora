// The worked examples (/examples), built by scripts/build-examples.ts. Server-only: a page passes one packet down.

import data from "@/seed/examples.json";
import type { Packet } from "./packet";

export interface Example {
  slug: string;
  metro: string;
  government: string;
  state: string;
  /** What this one shows, in a sentence. */
  teaches: string;
  packet: Packet;
}
export const EXAMPLES = data as unknown as Example[];
