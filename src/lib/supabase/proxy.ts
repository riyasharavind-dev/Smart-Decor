import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv, isAuthorizedAdminEmail } from "@/lib/env";

const ADMIN_ROUTE_PREFIX = "/admin";
const ADMIN_LOGIN_PATH = "/admin/login";
const ADMIN_API_PREFIX = "/api/admin";

function isAdminPagePath(pathname: string): boolean {
  return (
    pathname === ADMIN_ROUTE_PREFIX ||
    pathname.startsWith(`${ADMIN_ROUTE_PREFIX}/`)
  );
}

function isAdminApiPath(pathname: string): boolean {
  return (
    pathname === ADMIN_API_PREFIX ||
    pathname.startsWith(`${ADMIN_API_PREFIX}/`)
  );
}

/**
 * Refreshes the Supabase auth session via cookies and enforces verified
 * server-side authentication and admin allowlist authorization using getClaims().
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { url, publishableKey } = getSupabasePublicEnv();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Always verify claims immediately after creating the server client.
  const { data, error } = await supabase.auth.getClaims();
  const claims = error ? null : data?.claims ?? null;
  const email =
    claims && typeof claims.email === "string"
      ? claims.email.trim().toLowerCase()
      : null;
  const isAuthorized = isAuthorizedAdminEmail(email);

  const { pathname } = request.nextUrl;

  if (isAdminApiPath(pathname)) {
    if (!claims) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isAuthorized) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }
    return supabaseResponse;
  }

  if (pathname === ADMIN_LOGIN_PATH) {
    if (claims && isAuthorized) {
      const dashboardUrl = request.nextUrl.clone();
      dashboardUrl.pathname = ADMIN_ROUTE_PREFIX;
      dashboardUrl.search = "";
      return NextResponse.redirect(dashboardUrl);
    }
    return supabaseResponse;
  }

  if (isAdminPagePath(pathname)) {
    if (!claims) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = ADMIN_LOGIN_PATH;
      loginUrl.search = "";
      return NextResponse.redirect(loginUrl);
    }

    if (!isAuthorized) {
      return new NextResponse(
        "Access Denied: Your account is not authorized to access the Smart Decor admin system.",
        {
          status: 403,
          headers: { "content-type": "text/plain; charset=utf-8" },
        }
      );
    }
  }

  return supabaseResponse;
}
