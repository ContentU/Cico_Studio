import nodemailer from "nodemailer";
import { emailField, guardRequest, isDeliveryAllowed, jsonResponse, methodNotAllowed, methodOptions, str, stripControl, upstreamSignal } from "../../../lib/api-guard.mjs";

// Endpoint del form Contatti (POST /api/contatti).
//
// Cosa fa: valida i dati (stesse regole del client), scarta i bot tramite il
// campo honeypot `website` e consegna la richiesta.
//
// CONSEGNA (in ordine di priorità):
//   0) SMTP (es. casella Aruba): se sono impostate SMTP_USER e SMTP_PASS
//      (host default smtps.aruba.it, porta 465 SSL) la richiesta parte come email
//      da quella casella verso CONTACT_TO_EMAIL (default = SMTP_USER). Variabili
//      solo su Netlify, mai nel codice né su GitHub.
//   1) Brevo (email transazionale): se sono impostate BREVO_API_KEY e
//      CONTACT_FROM_EMAIL (mittente VERIFICATO in Brevo, es. hello@cicostudio.it)
//      la richiesta arriva per email a CONTACT_TO_EMAIL (default hello@cicostudio.it),
//      con "Rispondi a" = email di chi ha scritto. Variabili solo su Netlify,
//      mai nel codice né su GitHub.
//   2) se è impostata la variabile d'ambiente CONTACT_WEBHOOK_URL, la richiesta
//     viene inviata in POST (JSON) a quell'URL: va bene un webhook di
//     Make/Zapier/n8n, un endpoint WordPress o un servizio email;
//   • in produzione senza webhook risponde 503, così il form mostra
//     l'errore invece di perdere silenziosamente le richieste.
//
// SICUREZZA (lib/api-guard.mjs): Origin same-origin/allowlist, JSON stretto
// (Content-Type, oggetto, max 16 KiB letti in streaming), validazione dei tipi,
// header email senza CR/LF, timeout verso i provider, log senza dati personali,
// risposte no-store. Rate limit distribuito: netlify/edge-functions/rl-contatti.ts.
// ANTEPRIME: fuori dal contesto "production" di Netlify la consegna è soppressa
// (risposta 503 `preview: true`), anche se le variabili d'ambiente sono ereditate.
// Punto di innesto per Brevo/email: sostituire il blocco "CONSEGNA" qui sotto.

export const runtime = "nodejs";

// Never cache unsupported-method responses; do not invoke delivery handlers.
export const GET = methodNotAllowed;
export const HEAD = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const OPTIONS = methodOptions;

const TIPOLOGIE_MAX = 120;
const PREFERENZE = ["email", "telefono", "whatsapp"];

export async function POST(request) {
  const guard = await guardRequest(request);
  if (guard.response) return guard.response;
  const body = guard.body;

  // Honeypot: rispondiamo "ok" ai bot senza fare nulla
  if (body.website) return jsonResponse({ ok: true });

  const raw = {
    nome: str(body.nome, 120),
    telefono: str(body.telefono, 40),
    email: emailField(body.email),
    tipologia: str(body.tipologia, TIPOLOGIE_MAX),
    messaggio: str(body.messaggio, 3000),
  };
  const errors = Object.keys(raw).filter((k) => raw[k] === null);
  const data = {
    nome: stripControl(raw.nome ?? ""),
    telefono: stripControl(raw.telefono ?? ""),
    email: raw.email ?? "",
    tipologia: stripControl(raw.tipologia ?? ""),
    messaggio: stripControl(raw.messaggio ?? "", { multiline: true }),
    preferenza: PREFERENZE.includes(body.preferenza) ? body.preferenza : "",
    privacy: body.privacy === true,
    ricevutaIl: new Date().toISOString(),
  };

  if (data.nome.length < 2) errors.push("nome");
  if (!data.email) errors.push("email");
  if (data.telefono && !/^[+()\d\s.-]{6,}$/.test(data.telefono)) errors.push("telefono");
  if (!data.tipologia) errors.push("tipologia");
  if (!data.privacy) errors.push("privacy");
  if (errors.length) {
    return jsonResponse({ error: "Dati non validi", fields: [...new Set(errors)] }, 422);
  }

  if (!isDeliveryAllowed()) {
    console.warn("[contatti] anteprima: consegna soppressa (contesto non production)");
    return jsonResponse({ error: "Invio disattivato nelle anteprime", preview: true }, 503);
  }

  // ---------------- CONSEGNA ----------------
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const brevoKey = process.env.BREVO_API_KEY;
  const fromEmail = process.env.CONTACT_FROM_EMAIL;
  const toEmail = process.env.CONTACT_TO_EMAIL || "hello@cicostudio.it";
  const webhook = process.env.CONTACT_WEBHOOK_URL;
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rows = [
    ["Nome", data.nome],
    ["Email", data.email],
    ["Telefono", data.telefono || "—"],
    ["Tipologia", data.tipologia],
    ["Preferenza di contatto", data.preferenza || "—"],
    ["Messaggio", data.messaggio || "—"],
    ["Ricevuta il", data.ricevutaIl],
  ];
  const subject = `Nuova richiesta dal sito — ${data.nome} (${data.tipologia})`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html =
    "<h2>Nuova richiesta dal sito</h2><table cellpadding=\"6\">" +
    rows.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("") +
    "</table>";

  if (smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT) || 465;
    const to = process.env.CONTACT_TO_EMAIL || smtpUser;
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtps.aruba.it",
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });
      await transporter.sendMail({
        from: { name: "Sito CICO", address: process.env.CONTACT_FROM_EMAIL || smtpUser },
        to,
        // Oggetto indirizzo: nodemailer codifica il nome, nessuna concatenazione di header.
        replyTo: { name: data.nome, address: data.email },
        subject,
        text,
        html,
      });
    } catch (err) {
      console.error("[contatti] invio SMTP fallito:", err?.code || err?.name || "errore");
      return jsonResponse({ error: "Consegna non riuscita" }, 502);
    }
  } else if (brevoKey && fromEmail) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        signal: upstreamSignal(),
        headers: { "api-key": brevoKey, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          sender: { email: fromEmail, name: "Sito CICO" },
          to: [{ email: toEmail }],
          replyTo: { email: data.email, name: data.nome },
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });
      if (!res.ok) throw new Error(`brevo ${res.status}`);
    } catch (err) {
      console.error("[contatti] invio Brevo fallito:", err?.name === "TimeoutError" ? "timeout" : "provider_error");
      return jsonResponse({ error: "Consegna non riuscita" }, 502);
    }
  } else if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        signal: upstreamSignal(),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    } catch (err) {
      console.error("[contatti] consegna fallita:", err?.name === "TimeoutError" ? "timeout" : "provider_error");
      return jsonResponse({ error: "Consegna non riuscita" }, 502);
    }
  } else {
    console.error("[contatti] nessun provider di consegna configurato: richiesta non consegnata");
    return jsonResponse({ error: "Servizio non configurato" }, 503);
  }
  // -------------------------------------------

  return jsonResponse({ ok: true });
}
