import { NextResponse } from "next/server";
import { lowercaseRedirect } from "./lib/slug.mjs";

// WordPress slugs are lowercase. The redirect lives here and not in the page,
// because Next 14 drops the Location header when it serves a cached ISR redirect.
export function middleware(request) {
  const target = lowercaseRedirect(request.nextUrl.pathname);
  if (!target) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url, 308);
}

export const config = { matcher: ["/portfolio/:path*", "/blog/:path*"] };
