import { SITE_URL } from "../lib/seo";
import { servizioSlugs } from "../lib/serviziContent";
export const revalidate = 3600;
const base = (process.env.WORDPRESS_API_URL || "https://cms.cicostudio.it/wp-json/wp/v2").replace(/\/$/,"");
async function slugs(type) {
  const result = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${base}/${type}?per_page=100&page=${page}&_fields=slug&status=publish`, {next:{revalidate:3600}});
    if (!res.ok) throw new Error("CMS sitemap request failed: "+res.status);
    const rows = await res.json();
    if (!Array.isArray(rows)) throw new Error("Invalid CMS sitemap response");
    for (const row of rows) if (typeof row.slug === "string" && row.slug) result.push(row.slug);
    const total = Number(res.headers.get("X-WP-TotalPages"));
    if (rows.length < 100 || (total > 0 && page >= total)) break;
    if (page >= 100) throw new Error("CMS sitemap pagination limit reached");
  }
  return result;
}
export default async function sitemap() {
  const paths = ["/","/portfolio","/blog","/team","/contatti","/strumenti-ai",...servizioSlugs.map(s=>"/"+s)];
  // Never use demo fallback records. Fail revalidation rather than overwrite a valid sitemap with partial data.
  const [portfolio, posts] = await Promise.all([slugs("portfolio"),slugs("posts")]);
  paths.push(...portfolio.map(s=>"/portfolio/"+encodeURIComponent(s)),...posts.map(s=>"/blog/"+encodeURIComponent(s)));
  return [...new Set(paths)].map(path=>({url:new URL(path,SITE_URL).href}));
}
