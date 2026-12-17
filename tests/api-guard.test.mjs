import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_BODY_BYTES, methodNotAllowed, methodOptions, deployContext, emailField, guardRequest, isAllowedOrigin, isDeliveryAllowed,
  isJsonContentType, isValidEmail, readJsonObject, str, stripControl,
} from "../lib/api-guard.mjs";

const req = (body, headers = {}, url = "https://cicostudio.it/api/contatti") =>
  new Request(url, { method: "POST", body, headers: { host: new URL(url).host, ...headers } });
const jsonReq = (body, headers = {}) => req(body, { "content-type": "application/json", ...headers });

test("content type must be application/json (params allowed)", () => {
  assert.equal(isJsonContentType("application/json"), true);
  assert.equal(isJsonContentType("Application/JSON; charset=utf-8"), true);
  for (const v of [null, "", "text/plain", "application/json-patch+json", "multipart/form-data", "application/x-www-form-urlencoded"])
    assert.equal(isJsonContentType(v), false, String(v));
});

test("rejects non-JSON media type with 415", async () => {
  await assert.rejects(readJsonObject(req("{}", { "content-type": "text/plain" })), { status: 415 });
});

for (const [label, body] of [["null", "null"], ["array", "[]"], ["string", '"x"'], ["number", "1"], ["broken", "{"], ["empty", ""]]) {
  test(`rejects ${label} body with 400`, async () => {
    await assert.rejects(readJsonObject(jsonReq(body)), { status: 400 });
  });
}

test("rejects invalid UTF-8 with 400", async () => {
  await assert.rejects(readJsonObject(jsonReq(new Uint8Array([0x7b, 0xff, 0x7d]))), { status: 400 });
});

test("accepts a plain object", async () => {
  assert.deepEqual(await readJsonObject(jsonReq('{"a":1}')), { a: 1 });
});

test("rejects bodies over the limit by Content-Length", async () => {
  const r = jsonReq("{}", { "content-length": String(MAX_BODY_BYTES + 1) });
  await assert.rejects(readJsonObject(r), { status: 413 });
});

test("rejects bodies over the limit while streaming (no Content-Length)", async () => {
  let pulled = 0;
  const stream = new ReadableStream({
    pull(c) { pulled++; c.enqueue(new Uint8Array(4096).fill(0x20)); },
  });
  const r = new Request("https://cicostudio.it/api/x", { method: "POST", body: stream, duplex: "half", headers: { "content-type": "application/json" } });
  await assert.rejects(readJsonObject(r), { status: 413 });
  assert.ok(pulled <= Math.ceil(MAX_BODY_BYTES / 4096) + 2, "stopped reading soon after the limit");
});

test("body exactly at the limit is accepted", async () => {
  const pad = " ".repeat(MAX_BODY_BYTES - 2);
  assert.deepEqual(await readJsonObject(jsonReq("{}" + pad)), {});
});

test("origin: missing Origin (CLI) allowed, cross-site fetch metadata rejected", () => {
  assert.equal(isAllowedOrigin(req("{}")), true);
  assert.equal(isAllowedOrigin(req("{}", { "sec-fetch-site": "same-origin" })), true);
  assert.equal(isAllowedOrigin(req("{}", { "sec-fetch-site": "cross-site" })), false);
});

test("origin: same-origin on any deploy host, allowlist, rejects others", () => {
  const preview = "https://deploy-preview-17--cicostudio.netlify.app/api/contatti";
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://deploy-preview-17--cicostudio.netlify.app" }, preview)), true);
  assert.equal(isAllowedOrigin(req("{}", { origin: "http://localhost:8889" }, "http://localhost:8889/api/contatti")), true);
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://www.cicostudio.it" })), true);
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://evil.example" })), false);
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://cicostudio.it.evil.example" })), false);
  assert.equal(isAllowedOrigin(req("{}", { origin: "null" })), false);
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://evil.example", "x-forwarded-host": "cicostudio.it" })), false);
});

test("guardRequest maps failures to no-store JSON responses", async () => {
  const bad = await guardRequest(jsonReq("{}", { origin: "https://evil.example" }));
  assert.equal(bad.response.status, 403);
  assert.equal(bad.response.headers.get("cache-control"), "no-store");
  const big = await guardRequest(jsonReq("[]"));
  assert.equal(big.response.status, 400);
  assert.deepEqual((await guardRequest(jsonReq('{"x":1}'))).body, { x: 1 });
});

test("str: only strings, trimmed and bounded", () => {
  assert.equal(str(undefined, 5), "");
  assert.equal(str(null, 5), "");
  assert.equal(str("  abcdefg ", 5), "abcde");
  for (const v of [1, true, {}, []]) assert.equal(str(v, 5), null);
});

test("stripControl removes header-breaking characters", () => {
  assert.equal(stripControl("Mario\r\nBcc: x@y.it"), "Mario  Bcc: x@y.it");
  assert.equal(stripControl("a\u2028b\u0000"), "a b");
  assert.equal(stripControl("riga1\r\nriga2\tz", { multiline: true }), "riga1\nriga2 z");
});

test("email validation", () => {
  for (const ok of ["a@b.it", "nome.cognome+tag@studio.example.com"]) assert.equal(isValidEmail(ok), true, ok);
  for (const ko of ["", "a@b", "a b@c.it", "a@b.it\r\nBcc:x@y.it", "<a@b.it>", "a,b@c.it", "a@b@c.it", "x".repeat(250) + "@b.it", null, 5])
    assert.equal(isValidEmail(ko), false, String(ko));
});

test("delivery requires explicit and consistent production context", () => {
  assert.equal(isDeliveryAllowed({}, undefined), false);
  assert.equal(isDeliveryAllowed({ CICO_DEPLOY_CONTEXT: "production" }, undefined), true);
  assert.equal(isDeliveryAllowed({ CICO_DEPLOY_CONTEXT: "deploy-preview" }, undefined), false);
  assert.equal(isDeliveryAllowed({ CONTEXT: "branch-deploy" }, undefined), false);
  assert.equal(isDeliveryAllowed({}, { context: { deploy: { context: "dev" } } }), false);
  // Conflicting context sources always deny delivery.
  assert.equal(isDeliveryAllowed({ CICO_DEPLOY_CONTEXT: "production" }, { context: { deploy: { context: "deploy-preview" } } }), false);
  assert.equal(isDeliveryAllowed({ CICO_DEPLOY_CONTEXT: "deploy-preview", CONTEXT: "production" }, undefined), false);
  assert.equal(isDeliveryAllowed({ CICO_DEPLOY_CONTEXT: "deploy-preview" }, { context: { deploy: { context: "production" } } }), false);
  assert.equal(isDeliveryAllowed({ CONTEXT: "production" }, undefined), true);
  assert.equal(isDeliveryAllowed({ NODE_ENV: "development" }, undefined), false);
  assert.equal(deployContext({}, undefined), "");
});

test("origin rejects spoofed forwarded host and scheme mismatch", () => {
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://evil.example", "x-forwarded-host": "evil.example", host: "evil.example" })), false);
  assert.equal(isAllowedOrigin(req("{}", { origin: "http://cicostudio.it" })), false);
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://cicostudio.it", "sec-fetch-site": "cross-site" })), false);
  assert.equal(isAllowedOrigin(req("{}", { origin: "https://cicostudio.it/path" })), false);
});

test("email field rejects control characters and oversized input without truncation", () => {
  assert.equal(emailField("  test@example.com  "), "test@example.com");
  assert.equal(emailField("test@example.com\r\n"), null);
  assert.equal(emailField("test\u0000@example.com"), null);
  assert.equal(emailField("a".repeat(250) + "@example.com"), null);
  assert.equal(emailField({ email: "test@example.com" }), null);
});

test("unsupported methods return empty 405, no-store and correct Allow", async () => {
  const response = methodNotAllowed();
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("allow"), "POST, OPTIONS");
  assert.equal(await response.text(), "");
});

test("OPTIONS returns empty 204, no-store and correct Allow", async () => {
  const response = methodOptions();
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("allow"), "POST, OPTIONS");
  assert.equal(await response.text(), "");
});
