import { SITE_URL } from "../lib/seo";
export default function robots() {
  const preview = process.env.CONTEXT && process.env.CONTEXT !== "production";
  return preview ? {rules:{userAgent:"*",disallow:"/"}} : {rules:{userAgent:"*",allow:"/",disallow:"/api/"},sitemap: SITE_URL+"/sitemap.xml"};
}
