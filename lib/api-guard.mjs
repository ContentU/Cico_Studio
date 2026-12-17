// Shared guards for the public POST endpoints (/api/contatti, /api/newsletter).
// Plain ESM with no Next imports, so tests/api-guard.test.mjs can run it with
// `node --test`. Distributed rate limiting is NOT here: it lives in the Netlify
// edge functions in netlify/edge-functions/ (platform rule, per IP + domain).

export const MAX_BODY_BYTES = 16 * 1024;
export const UPSTREAM_TIMEOUT_MS = 10_000;

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export function jsonResponse(body, status = 200) {
  return Response.json(body, { status, headers: NO_STORE });
}

// Explicit unsupported-method responses avoid Next's automatic cacheable 405.
export function methodNotAllowed() {
  return new Response(null, {
    status: 405,
    headers: { ...NO_STORE, Allow: "POST, OPTIONS" },
  });
}

export function methodOptions() {
  return new Response(null, {
    status: 204,
    headers: { ...NO_STORE, Allow: "POST, OPTIONS" },
  });
}

export class GuardError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Strict JSON media type: application/json with optional parameters (charset).
export function isJsonContentType(value) {
  if (!value) return false;
  return value.split(";")[0].trim().toLowerCase() === "application/json";
}

// Reads at most `maxBytes` from the stream before parsing; rejects larger bodies
// (by Content-Length up front, or while streaming when it is missing/false).
// Returns a plain object or throws GuardError (400/413/415).
export async function readJsonObject(request, maxBytes = MAX_BODY_BYTES) {
  if (!isJsonContentType(request.headers.get("content-type"))) {
    throw new GuardError(415, "Content-Type non supportato");
  }
  const declared = request.headers.get("content-length");
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) {
    throw new GuardError(413, "Richiesta troppo grande");
  }
  const chunks = [];
  let size = 0;
  if (request.body) {
    const reader = request.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new GuardError(413, "Richiesta troppo grande");
      }
      chunks.push(value);
    }
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  let parsed;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new GuardError(400, "JSON non valido");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new GuardError(400, "JSON non valido");
  }
  return parsed;
}

// Compare the complete origin, not caller-controlled forwarded host headers.
// Explicit production aliases remain supported when the adapter uses an internal URL.
export const ALLOWED_ORIGINS = ["https://cicostudio.it", "https://www.cicostudio.it", "https://cicostudio.netlify.app"];

export function isAllowedOrigin(request, allowed = ALLOWED_ORIGINS) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site") return false;
  if (origin === null) return site === null || site === "same-origin" || site === "none";
  try {
    const u = new URL(origin);
    if (!["https:", "http:"].includes(u.protocol) || u.origin !== origin) return false;
    return allowed.includes(origin) || u.origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

// Strings only; anything else (number/object/array) becomes null = invalid type.
export function str(v, max) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  return v.trim().slice(0, max);
}

// Removes CR/LF and other control characters (keeps \n only when multiline).
export function stripControl(s, { multiline = false } = {}) {
  const re = multiline ? /[\u0000-\u0009\u000B-\u001F\u007F\u2028\u2029]/g : /[\u0000-\u001F\u007F\u2028\u2029]/g;
  return s.replace(re, multiline ? (c) => (c === "\t" ? " " : "") : " ").trim();
}

// Conservative address check, also excludes characters that matter in headers.
export function isValidEmail(email) {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    !/[\s\u0000-\u001F\u007F-\u009F<>()\[\]\\,;:"]/.test(email) &&
    /^[^@]{1,64}@[^@]+\.[^@.]{2,}$/.test(email)
  );
}

// Fail closed: only an explicitly identified production deployment can deliver.
// Any contradictory runtime/build context denies delivery. Local development
// never calls real providers, even if credentials are present.
function deploymentContexts(env, netlify) {
  return [
    netlify?.context?.deploy?.context,
    env ? env.CICO_DEPLOY_CONTEXT : process.env.CICO_DEPLOY_CONTEXT,
    env ? env.CONTEXT : process.env.CONTEXT,
  ].filter(Boolean);
}

export function deployContext(env, netlify = globalThis.Netlify) {
  return deploymentContexts(env, netlify)[0] || "";
}

export function isDeliveryAllowed(env, netlify = globalThis.Netlify) {
  const contexts = deploymentContexts(env, netlify);
  return contexts.length > 0 && contexts.every(value => value === "production");
}

// Reject overlong email addresses instead of silently truncating them.
export function emailField(value) {
  if (typeof value !== "string" || /[\u0000-\u001F\u007F-\u009F\u2028\u2029]/.test(value)) return null;
  const email = value.trim();
  return isValidEmail(email) ? email : null;
}

export function upstreamSignal(ms = UPSTREAM_TIMEOUT_MS) {
  return AbortSignal.timeout(ms);
}

// Common prologue for both endpoints. Returns { body } or { response }.
export async function guardRequest(request) {
  if (!isAllowedOrigin(request)) return { response: jsonResponse({ error: "Origine non consentita" }, 403) };
  try {
    return { body: await readJsonObject(request) };
  } catch (err) {
    if (err instanceof GuardError) return { response: jsonResponse({ error: err.message }, err.status) };
    return { response: jsonResponse({ error: "Richiesta non valida" }, 400) };
  }
}
