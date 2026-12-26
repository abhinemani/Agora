import type { MetadataRoute } from "next";
import { govSlug, routesOf } from "@/lib/buy-routes";
import { LOCAL_POLICIES } from "@/lib/local-rules";
import { SITE } from "@/lib/site";
import { allStateRules } from "@/lib/state-rules";

/** The public pages worth finding in a search engine. Contracts, requests and anything behind an account are left out. */
const PAGES = ["", "/guide", "/rules", "/what-can-i-buy", "/what-can-i-buy/rules?region=dallas-fort-worth", "/what-can-i-buy/rules?region=denver", "/what-can-i-buy/rules?region=phoenix", "/examples", "/data", "/data/coops", "/browse", "/contracts", "/programs", "/dive", "/ask", "/quote-check", "/spend-check", "/brief", "/marketplaces", "/storefronts"];

export default function sitemap(): MetadataRoute.Sitemap {
  const rules = [...allStateRules().map((r) => `/rules/${r.code.toLowerCase()}`), ...LOCAL_POLICIES.filter((p) => routesOf(p.state, p.agency).length).map((p) => `/rules/${p.state.toLowerCase()}/${govSlug(p.agency)}`)];
  return [...PAGES, ...rules].map((path) => ({ url: `${SITE}${path}` }));
}
