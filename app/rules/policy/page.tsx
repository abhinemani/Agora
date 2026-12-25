// The buying rules for one government and one purchase: its own policy, state law, the contract, the money and who signs,
// each with the words it rests on (lib/rule-map.ts), and a way to find or attach a policy Agora hasn't read.

import type { Metadata } from "next";
import { RulesExplorer } from "@/components/RulesExplorer";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "Add a policy · Agora",
  description: "See which rules apply to a local government purchase: the agency's own policy, state law, co-op and grant rules, and who has to approve it, each with its source.",
};

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-5xl pb-10">
      <PageTitle title="Add your government's own rules">Agora reads the policy, quotes every amount it finds, and uses it once a person has checked it.</PageTitle>
      <RulesExplorer />
    </div>
  );
}
