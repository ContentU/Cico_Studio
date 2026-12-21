// Content-Security-Policy is shipped as REPORT-ONLY (no report endpoint: violations
// only appear in the browser console). Inventory of what the site loads:
//   • Typekit (TT Travel Next): stylesheet + fonts from use.typekit.net, p.typekit.net
//   • YouTube embeds (youtube-nocookie.com) + thumbnails (img.youtube.com)
//   • CMS images from cms.cicostudio.it (WordPress, possibly via *.wp.com)
//   • hosted Brevo newsletter iframe, loaded only after opening the dialog
//   • inline JSON-LD and Next.js inline bootstrap scripts, inline style attributes
// Switch to an enforced "Content-Security-Policy" only after checking the console
// on every template (home, servizi, portfolio, blog, contatti) shows no violations.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://use.typekit.net https://p.typekit.net",
  "font-src 'self' data: https://use.typekit.net",
  "img-src 'self' data: blob: https://cms.cicostudio.it https://*.wp.com https://img.youtube.com https://p.typekit.net",
  "media-src 'self' https://cms.cicostudio.it",
  "frame-src https://www.youtube-nocookie.com https://4b5fb5d2.sibforms.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  // Only APIs the site never uses. autoplay/fullscreen/encrypted-media/
  // picture-in-picture stay at browser defaults so YouTube iframes keep working.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Content-Security-Policy-Report-Only", value: csp },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Netlify deploy context ("production", "deploy-preview", "branch-deploy"),
  // inlined at build time: the API routes use it to suppress real deliveries
  // outside production (see lib/api-guard.mjs).
  env: { CICO_DEPLOY_CONTEXT: process.env.CONTEXT || "" },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Vecchio URL della pagina Hotel (prima versione) → nuova pagina di servizio
      { source: "/hotel", destination: "/fotografia-hotel", permanent: true },
    ];
  },
};

export default nextConfig;
