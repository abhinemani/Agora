import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MemoFile } from "@/components/MemoFile";
import { PacketView } from "@/components/PacketView";
import { EXAMPLES } from "@/lib/examples";
import { memoOf } from "@/lib/memo";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return EXAMPLES.find((e) => e.slug === slug);
};
export const generateStaticParams = () => EXAMPLES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await find(params);
  return e ? { title: `${memoOf(e.packet).title} at ${e.government}: an example`, description: e.teaches, alternates: { canonical: `/examples/${e.slug}` } } : {};
}

export default async function ExamplePage({ params }: Props) {
  const e = (await find(params)) ?? notFound();
  const who = e.government.startsWith("City of") ? `The ${e.government}` : e.government;
  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10">
      <Link href="/examples" className="inline-flex min-h-[44px] items-center text-sm text-base-darker hover:text-ink print:hidden">
        ← All six examples
      </Link>
      {/* Printed too, so a copy never passes for the government's own memo. */}
      <p data-example-note className="border-l-4 border-primary bg-primary-lighter px-4 py-3 text-ui-xs text-ink">
        <strong>An example, not a real request.</strong> <span className="print:hidden">{e.teaches} </span>{who}&apos;s rules, and any contract or price shown, come from published records Agora read by {memoOf(e.packet).date}. The purchase is made up, and {who.replace(/^The/, "the")} is not an Agora customer.
      </p>
      <PacketView packet={e.packet} byline="Built by Agora from the request, by rules." tools={<MemoFile packet={e.packet} example />} />
    </div>
  );
}
