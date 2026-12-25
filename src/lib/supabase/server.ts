import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabasePublicEnv, isAuthorizedAdminEmail } from "@/lib/env";

/**
 * Creates a Supabase client for Server Components, Server Actions, and Route Handlers.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabasePublicEnv();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component; session refresh is handled by proxy.ts.
        }
      },
    },
  });
}

/**
 * Verifies the current user's JWT claims on the server using getClaims().
 * Never trusts unverified client-side session state.
 */
export async function getVerifiedClaims() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return null;
  }

  return data.claims;
}

export type AdminSessionResult =
  | { status: "authorized"; email: string }
  | { status: "forbidden"; email: string | null }
  | { status: "unauthenticated"; email: null };

/**
 * Server-only: evaluates authentication (via getClaims) and admin allowlist membership.
 */
export async function getAdminSession(): Promise<AdminSessionResult> {
  const claims = await getVerifiedClaims();
  if (!claims) {
    return { status: "unauthenticated", email: null };
  }

  const email =
    typeof claims.email === "string" ? claims.email.trim().toLowerCase() : null;

  if (!isAuthorizedAdminEmail(email)) {
    return { status: "forbidden", email };
  }

  return { status: "authorized", email: email! };
}

/**
 * Server-only guard for protected admin Server Components, Server Actions, and Route Handlers.
 * Redirects unauthenticated users to /admin/login and throws on unauthorized users.
 */
export async function requireAdminSession(): Promise<{ email: string }> {
  const session = await getAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (session.status === "forbidden") {
    throw new Error("Access denied: account is not authorized for admin access.");
  }

  return { email: session.email };
}
