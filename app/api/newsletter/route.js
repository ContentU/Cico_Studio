import { emailField, guardRequest, isDeliveryAllowed, jsonResponse, methodNotAllowed, methodOptions, upstreamSignal } from "../../../lib/api-guard.mjs";

// POST /api/newsletter — iscrive un indirizzo alla lista Brevo.
// Iscrizione diretta (senza double opt-in): richiede il consenso privacy.
// (Il flusso double opt-in NON è stato modificato: serve un workflow approvato.)
//
// Variabili d'ambiente (mai nel codice né su GitHub):
//   BREVO_API_KEY   chiave API Brevo (SMTP & API → Chiavi API)
//   BREVO_LIST_ID   ID numerico della lista (Contatti → Liste)
//
// Consegna consentita solo in contesto production esplicito; senza chiave/lista risponde 503.
// Se il contatto esiste già viene semplicemente aggiornato (updateEnabled).
//
// SICUREZZA: vedi lib/api-guard.mjs (Origin, JSON stretto max 16 KiB, timeout,
// log senza email, no-store). Rate limit: netlify/edge-functions/rl-newsletter.ts.
// ANTEPRIME: fuori dal contesto "production" l'iscrizione è soppressa (503,
// `preview: true`) anche se le variabili Brevo sono ereditate.

export const runtime = "nodejs";

// Never cache unsupported-method responses; do not invoke delivery handlers.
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

  if (body.website) return jsonResponse({ ok: true }); // honeypot

  const email = emailField(body.email);
  if (!email) {
    return jsonResponse({ error: "Email non valida" }, 422);
  }
  if (body.consent !== true) {
    return jsonResponse({ error: "Consenso mancante" }, 422);
  }

  if (!isDeliveryAllowed()) {
    console.warn("[newsletter] anteprima: iscrizione soppressa (contesto non production)");
    return jsonResponse({ error: "Iscrizione disattivata nelle anteprime", preview: true }, 503);
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !listId) {
    console.error("[newsletter] BREVO_API_KEY / BREVO_LIST_ID non configurate");
    return jsonResponse({ error: "Servizio non configurato" }, 503);
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      signal: upstreamSignal(),
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }),
    });
    // 201 = creato, 204 = già presente e aggiornato
    if (res.status !== 201 && res.status !== 204) {
      // Il corpo della risposta Brevo può contenere l'email: logghiamo solo lo status.
      console.error("[newsletter] Brevo ha risposto", res.status);
      return jsonResponse({ error: "Iscrizione non riuscita" }, 502);
    }
  } catch (err) {
    console.error("[newsletter] errore di rete verso Brevo:", err?.name === "TimeoutError" ? "timeout" : "rete");
    return jsonResponse({ error: "Iscrizione non riuscita" }, 502);
  }

  return jsonResponse({ ok: true });
}
