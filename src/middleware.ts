import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isKoreanRequest } from "@/shared/utils/locale";

export async function middleware(request: NextRequest) {
  // Block hidden pages
  if (request.nextUrl.pathname.startsWith("/lab")) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  // Retired pages (stale third-party feeds) — permanent redirect so they drop out of the index
  if (/^\/(pulse|releases)(\/|$)/.test(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/", request.url), 308);
  }

  let response = NextResponse.next({ request });

  // Keep the preferred-lang cookie (read by client components) in line with the shared rule.
  // There is no manual language switch, so it is recomputed on every request; a stale
  // value (e.g. "en" set once from an English browser) no longer sticks for a year.
  const detectedLang = isKoreanRequest(request.headers) ? "ko" : "en";
  const preferredLang: "ko" | "en" | null =
    request.cookies.get("preferred-lang")?.value === detectedLang ? null : detectedLang;
  if (preferredLang) {
    response.cookies.set("preferred-lang", preferredLang, {
      maxAge: 31536000,
      path: "/",
      sameSite: "lax",
    });
  }

  // Only create Supabase client and refresh session if user has auth cookies
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (hasAuthCookie) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set(name, value);
            });
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
            // Re-apply preferred-lang cookie after response recreation
            if (preferredLang) {
              response.cookies.set("preferred-lang", preferredLang, {
                maxAge: 31536000,
                path: "/",
                sameSite: "lax",
              });
            }
          },
        },
      },
    );
    await supabase.auth.getUser();
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
