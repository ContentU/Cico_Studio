import test from "node:test";
import assert from "node:assert/strict";
import { lowercaseRedirect } from "../lib/slug.mjs";
import { WordPressError, lookupPublished, publishedByIds, publishedSlugs } from "../lib/wp-transport.mjs";

const record = { id: 17, slug: "real-project", status: "publish", title: { rendered: "Real project" } };
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers });
function fixture(...responses) {
  const calls = [];
  return { calls, options: {
    fetcher: async (url, opts) => {
      calls.push({ url, opts });
      const response = responses.shift();
      assert.ok(response, "Unexpected additional request");
      if (response instanceof Error) throw response;
      return response;
    },
    pause: async () => {}, logger: { warn() {} },
  }};
}

for (const type of ["portfolio", "posts"]) {
  test(`${type}: published record, ISR and timeout options`, async () => {
    const f = fixture(json([record]));
    assert.deepEqual(await lookupPublished(type, record.slug, f.options), record);
    assert.equal(f.calls[0].opts.next.revalidate, 3600);
    assert.ok(f.calls[0].opts.signal instanceof AbortSignal);
    assert.ok(f.calls[0].url.includes(`/${type}?slug=real-project&status=publish&_embed`));
  });
  test(`${type}: a successful empty collection is the only missing result`, async () => {
    const f = fixture(json([]));
    assert.equal(await lookupPublished(type, "missing", f.options), null);
  });
}

test("timeout then successful retry returns real record", async () => {
  const f = fixture(new Error("simulated timeout"), json([record]));
  assert.deepEqual(await lookupPublished("portfolio", record.slug, f.options), record);
  assert.equal(f.calls.length, 2);
});
test("persistent transport error rejects rather than returning null", async () => {
  const f = fixture(new Error("simulated timeout"), new Error("simulated timeout"));
  await assert.rejects(lookupPublished("posts", record.slug, f.options), WordPressError);
  assert.equal(f.calls.length, 2);
});
test("429 and 503 retry, but a failed retry throws", async () => {
  const f = fixture(json({}, 429), json({}, 503));
  await assert.rejects(lookupPublished("portfolio", record.slug, f.options), error => error.status === 503);
  assert.equal(f.calls.length, 2);
});
test("404 from collection endpoint is not a missing record", async () => {
  const f = fixture(json({}, 404));
  await assert.rejects(lookupPublished("portfolio", record.slug, f.options), error => error.status === 404);
  assert.equal(f.calls.length, 1);
});
test("403 is not retried", async () => {
  const f = fixture(json({}, 403));
  await assert.rejects(lookupPublished("posts", record.slug, f.options), error => error.status === 403);
  assert.equal(f.calls.length, 1);
});
test("malformed JSON never produces a missing result", async () => {
  const f = fixture(new Response("broken"), new Response("broken"));
  await assert.rejects(lookupPublished("posts", record.slug, f.options), WordPressError);
});
test("invalid collection, record and mismatched slug are errors", async () => {
  for (const body of [{}, [null], [{ slug: record.slug }], [{ ...record, slug: "other" }], [{ ...record, status: "draft" }]]) {
    const f = fixture(json(body));
    await assert.rejects(lookupPublished("portfolio", record.slug, f.options), WordPressError);
  }
});
test("slug inventory follows pagination headers and deduplicates", async () => {
  const f = fixture(json([{ slug: "a" }], 200, { "X-WP-TotalPages": "2" }), json([{ slug: "a" }, { slug: "b" }], 200, { "X-WP-TotalPages": "2" }));
  assert.deepEqual(await publishedSlugs("portfolio", f.options), ["a", "b"]);
  assert.ok(f.calls[1].url.includes("page=2"));
});
test("a failed inventory page rejects instead of returning partial data", async () => {
  const f = fixture(json([{ slug: "a" }], 200, { "X-WP-TotalPages": "2" }), json({}, 503), json({}, 503));
  await assert.rejects(publishedSlugs("posts", f.options), WordPressError);
});
test("invalid inventory slug rejects", async () => {
  const f = fixture(json([{ slug: "" }]));
  await assert.rejects(publishedSlugs("portfolio", f.options), WordPressError);
});
test("empty inventory with successful response is valid", async () => {
  const f = fixture(json([]));
  assert.deepEqual(await publishedSlugs("posts", f.options), []);
});
test("slug with different letter case resolves to the published record", async () => {
  const f = fixture(json([record]));
  assert.deepEqual(await lookupPublished("portfolio", "Real-Project", f.options), record);
});
test("only paths with capital letters are redirected", () => {
  assert.equal(lowercaseRedirect("/portfolio/Real-Project"), "/portfolio/real-project");
  assert.equal(lowercaseRedirect("/portfolio/real-project"), null);
  assert.equal(lowercaseRedirect("/blog/caff%C3%A8"), null);
});
test("manual relations are requested as one published list, in the editor order", async () => {
  const f = fixture(json([record]));
  assert.deepEqual(await publishedByIds("portfolio", [192, "47"], f.options), [record]);
  assert.equal(f.calls.length, 1);
  assert.ok(f.calls[0].url.includes("/portfolio?include=192,47&orderby=include&per_page=2&status=publish"));
});
test("no related ids means no request", async () => {
  const f = fixture();
  assert.deepEqual(await publishedByIds("posts", [], f.options), []);
  assert.equal(f.calls.length, 0);
});
