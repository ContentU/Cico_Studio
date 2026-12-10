// Lowercase version of a pathname, or null when it is already canonical.
// Percent escapes (%C3%A8) are not considered, to avoid redirect loops on encoded slugs.
export function lowercaseRedirect(pathname) {
  const withoutEscapes = pathname.replace(/%[0-9a-f]{2}/gi, "");
  return withoutEscapes === withoutEscapes.toLowerCase() ? null : pathname.toLowerCase();
}
