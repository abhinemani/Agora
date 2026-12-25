import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** The public pages worth finding in a search engine. Contracts, requests and anything behind an account are left out. */
const PAGES = ["", "/guide", "/rules", "/examples", "/data", "/browse", "/contracts", "/programs", "/dive", "/ask", "/quote-check", "/spend-check", "/brief", "/marketplaces", "/storefronts"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE}${path}` }));
}
