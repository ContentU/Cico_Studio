import { emailField, guardRequest, isDeliveryAllowed, jsonResponse, methodNotAllowed, methodOptions } from "../../../lib/api-guard.mjs";

// Legacy endpoint: newsletter signup is now handled by the hosted Brevo form.
// Preserve request validation, rate limiting, no-store and preview isolation,
// but never call the old upstream API or claim a subscription succeeded.
export const runtime = "nodejs";
export const GET = methodNotAllowed;
export const HEAD = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const OPTIONS = methodOptions;

export async function POST(request) {
  const guard = await guardRequest(request);
  if (guard.response) return guard.response;
  const body = guard.body;
  if (body.website) return jsonResponse({ ok: true }); // honeypot; no delivery
  if (!emailField(body.email)) return jsonResponse({ error: "Email non valida" }, 422);
  if (body.consent !== true) return jsonResponse({ error: "Consenso mancante" }, 422);
  if (!isDeliveryAllowed()) {
    return jsonResponse({ error: "Iscrizione disattivata nelle anteprime", preview: true }, 503);
  }
  return jsonResponse({ error: "Utilizza il modulo newsletter nel footer del sito" }, 410);
}
