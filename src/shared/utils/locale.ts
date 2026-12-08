/**
 * Single rule for picking Korean vs English, shared by the middleware
 * (preferred-lang cookie for client components) and server-rendered pages.
 *
 * 1. Visitors connecting from Korea (Vercel's x-vercel-ip-country = KR) get Korean.
 * 2. Otherwise, Korean if the browser's Accept-Language lists Korean at all.
 *
 * Outside Vercel (local `next dev` / `next start`) there is no geo header; those runs
 * are treated as Korea so a local preview matches what Korean visitors see. Send an
 * `x-vercel-ip-country` header to preview another country.
 */
export function isKoreanRequest(headers: { get(name: string): string | null }): boolean {
  const country = headers.get("x-vercel-ip-country") ?? (process.env.VERCEL ? null : "KR");
  if (country === "KR") return true;
  return /(^|[,\s])ko\b/i.test(headers.get("accept-language") ?? "");
}
