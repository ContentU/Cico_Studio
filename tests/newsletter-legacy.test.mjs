import test from "node:test";
import assert from "node:assert/strict";
import { GET, POST } from "../app/api/newsletter/route.js";

const request = (body, origin = "https://cicostudio.it") =>
  new Request("https://cicostudio.it/api/newsletter", {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify(body),
  });

test("legacy newsletter GET remains 405 no-store", async () => {
  const response = GET();
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("allow"), "POST, OPTIONS");
});

test("legacy endpoint never calls Brevo, in preview or production", async (t) => {
  const original = process.env.CICO_DEPLOY_CONTEXT;
  const runtime = process.env.CONTEXT;
  t.after(() => {
    if (original === undefined) delete process.env.CICO_DEPLOY_CONTEXT;
    else process.env.CICO_DEPLOY_CONTEXT = original;
    if (runtime === undefined) delete process.env.CONTEXT;
    else process.env.CONTEXT = runtime;
  });
  const fetchMock = t.mock.method(globalThis, "fetch", () => { throw new Error("No upstream calls allowed"); });
  for (const [context, expected] of [["deploy-preview", 503], ["production", 410]]) {
    process.env.CICO_DEPLOY_CONTEXT = context;
    process.env.CONTEXT = context;
    const response = await POST(request({ email: "qa@example.invalid", consent: true }));
    assert.equal(response.status, expected);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("legacy endpoint retains consent and origin checks", async () => {
  assert.equal((await POST(request({ email: "qa@example.invalid", consent: false }))).status, 422);
  assert.equal((await POST(request({ email: "qa@example.invalid", consent: true }, "https://example.invalid"))).status, 403);
});
