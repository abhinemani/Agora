import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Everything may be read except the API and the pages that belong to one person or one purchase. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/cart", "/checkout", "/orders", "/packet/", "/procurement", "/quote/", "/request/", "/requests", "/reset", "/verify"] }, sitemap: `${SITE}/sitemap.xml` };
}
