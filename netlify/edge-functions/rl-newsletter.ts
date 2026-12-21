// Pass-through edge function whose only job is to carry a Netlify code-based
// rate limit rule for /api/newsletter (distributed, enforced by the platform; not an
// in-memory counter). It returns nothing, so every request that is within the
// limit continues unchanged to the Next.js route handler. Over the limit,
// Netlify answers 429 itself before this code or the route run.
// Rule is validated in the deploy log "Post-processing" step; it can take up to
// ~10s after the threshold before blocking starts.
export default async () => {};

export const config = {
  path: "/api/newsletter",
  rateLimit: {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
};
