// The buying rules for one government and one purchase: its own policy, state law, the contract, the money and who signs,
// each with the words it rests on (lib/rule-map.ts), and a way to find or attach a policy Agora hasn't read.

import type { Metadata } from "next";
import { RulesExplorer } from "@/components/RulesExplorer";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "Buying rules · Agora",
  description: "See which rules apply to a local government purchase: the agency's own policy, state law, co-op and grant rules, and who has to approve it, each with its source.",
};

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-5xl pb-10">
      <PageTitle title="Which rules apply to this purchase?">Pick a government and an amount. Agora lays its own policy, state law and grant rules side by side, and quotes each one.</PageTitle>
      <RulesExplorer />
    </div>
  );
}
