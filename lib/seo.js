export const SITE_URL = "https://cicostudio.it";
export function pageMetadata(path, {title, description, image, type = "website"}) {
  const url = new URL(path, SITE_URL).href;
  const images = image && /^https?:\/\//i.test(image) ? [image] : undefined;
  return {title, description, alternates: {canonical: url},
    openGraph: {title, description, url, siteName: "CICO", locale: "it_IT", type, ...(images ? {images} : {})},
    twitter: {card: images ? "summary_large_image" : "summary", title, description, ...(images ? {images} : {})}};
}
export const organization = {"@context":"https://schema.org","@type":"Organization","@id":SITE_URL+"/#organization",name:"CICO",url:SITE_URL};
export function jsonLd(value) { return JSON.stringify(value).replace(/</g, "\\u003c"); }
