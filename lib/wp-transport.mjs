// Shared WordPress transport. A failed request must never masquerade as an empty collection.
export class WordPressError extends Error {
  constructor(message, { status, cause, retryable = false } = {}) {
    super(message, { cause });
    this.name = "WordPressError";
    this.status = status;
    this.retryable = retryable;
  }
}

export const WP_API_BASE = (
  process.env.WORDPRESS_API_URL || "https://cms.cicostudio.it/wp-json/wp/v2"
).replace(/\/$/, "");

export async function wpRequest(path, {
  revalidate = 3600,
  timeoutMs = 10000,
  retries = 1,
  fetcher = globalThis.fetch,
  pause = (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  logger = console,
} = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetcher(WP_API_BASE + path, {
        next: { revalidate },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) {
        throw new WordPressError("WordPress HTTP " + res.status + " on " + path, {
          status: res.status, retryable: res.status === 429 || res.status >= 500,
        });
      }
      const data = await res.json();
      return { data, headers: res.headers };
    } catch (cause) {
      const error = cause instanceof WordPressError ? cause :
        new WordPressError("WordPress request failed on " + path, { cause, retryable: true });
      const retry = error.retryable && attempt < retries;
      logger.warn("[wp]", retry ? "retry" : "failed", path, error.status ?? "transport/JSON", "attempt", attempt + 1);
      if (!retry) throw error;
      await pause(300);
    }
  }
}

export function requireCollection(data, path) {
  if (!Array.isArray(data) || data.some(item => !item || typeof item !== "object" || Array.isArray(item))) {
    throw new WordPressError("Invalid WordPress collection on " + path);
  }
  return data;
}

// Only a successful, well-formed empty response confirms a missing slug.
export async function lookupPublished(type, slug, options) {
  const path = "/" + type + "?slug=" + encodeURIComponent(slug) + "&status=publish&_embed";
  const { data } = await wpRequest(path, options);
  const items = requireCollection(data, path);
  if (!items.length) return null;
  // WordPress ignores letter case in the slug query (URLs with capitals are redirected by middleware.js).
  const wanted = slug.toLowerCase();
  const item = items.find(row => typeof row.slug === "string" && row.slug.toLowerCase() === wanted &&
    (row.status === undefined || row.status === "publish"));
  if (!item || !Number.isInteger(item.id) || !item.title || typeof item.title.rendered !== "string") {
    throw new WordPressError("Unexpected WordPress record on " + path);
  }
  return item;
}

// Manual relations: one filtered list, so drafts or removed records are simply left out
// (asking for them one by one returns 401 and would fail the whole page).
export async function publishedByIds(type, ids, options) {
  if (!ids.length) return [];
  const path = "/" + type + "?include=" + ids.map(Number).join(",") +
    "&orderby=include&per_page=" + ids.length + "&status=publish&_embed";
  const { data } = await wpRequest(path, options);
  return requireCollection(data, path);
}

export async function publishedSlugs(type, options) {
  const result = [];
  for (let page = 1; page <= 100; page++) {
    const path = "/" + type + "?per_page=100&page=" + page + "&_fields=slug&status=publish";
    const { data, headers } = await wpRequest(path, options);
    const rows = requireCollection(data, path);
    if (rows.some(row => typeof row.slug !== "string" || !row.slug)) {
      throw new WordPressError("Invalid WordPress slug on " + path);
    }
    result.push(...rows.map(row => row.slug));
    const total = Number(headers.get("X-WP-TotalPages"));
    if (Number.isInteger(total) && total > 0) {
      if (page >= total) return [...new Set(result)];
      if (!rows.length) throw new WordPressError("Unexpected empty WordPress page on " + path);
    } else if (rows.length < 100) {
      return [...new Set(result)];
    }
  }
  throw new WordPressError("WordPress pagination limit exceeded for " + type);
}
