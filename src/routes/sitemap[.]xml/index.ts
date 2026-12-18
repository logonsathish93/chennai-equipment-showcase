import { createFileRoute } from "@tanstack/react-router";
import { readPublicProducts } from "@/lib/public-content.server";
import { SITE_URL } from "@/lib/seo";

const staticPages = [
  ["/", "daily", "1.0"],
  ["/about", "monthly", "0.8"],
  ["/products", "weekly", "0.9"],
  ["/manufacturing", "monthly", "0.8"],
  ["/services", "monthly", "0.8"],
  ["/industries", "monthly", "0.8"],
  ["/projects", "weekly", "0.7"],
  ["/contact", "monthly", "0.9"],
] as const;

export const Route = createFileRoute("/sitemap.xml/")({
  server: {
    handlers: {
      GET: async () => {
        const products = await readPublicProducts();
        const pages = [
          ...staticPages.map(([path, frequency, priority]) => ({
            path,
            frequency,
            priority,
            updated: "",
          })),
          ...products.map((product) => ({
            path: `/products/${product.slug}`,
            frequency: "weekly",
            priority: "0.8",
            updated: product.updated_at.slice(0, 10),
          })),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((page) => `\n  <url><loc>${SITE_URL}${page.path}</loc>${page.updated ? `<lastmod>${page.updated}</lastmod>` : ""}<changefreq>${page.frequency}</changefreq><priority>${page.priority}</priority></url>`).join("")}\n</urlset>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
