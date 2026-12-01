import { SITE_URL } from "../lib/seo";
import { servizioSlugs } from "../lib/serviziContent";
import { publishedSlugs } from "../lib/wp-transport.mjs";
export const revalidate = 3600;

export default async function sitemap() {
  const paths = ["/","/portfolio","/blog","/team","/contatti","/strumenti-ai",...servizioSlugs.map(s=>"/"+s)];
  const [portfolio, posts] = await Promise.all([publishedSlugs("portfolio"),publishedSlugs("posts")]);
  paths.push(...portfolio.map(s=>"/portfolio/"+encodeURIComponent(s)),...posts.map(s=>"/blog/"+encodeURIComponent(s)));
  return [...new Set(paths)].map(path=>({url:new URL(path,SITE_URL).href}));
}
