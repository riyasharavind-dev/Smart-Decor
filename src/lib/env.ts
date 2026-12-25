export interface SupabasePublicEnv {
  url: string;
  publishableKey: string;
}

/**
 * Validates and returns public Supabase configuration.
 * Accesses NEXT_PUBLIC_ variables statically so Next.js can inline them in browser bundles.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  const missing: string[] = [];
  if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!publishableKey) missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

  if (missing.length > 0) {
    throw new Error(
      `Missing required Supabase environment variable(s): ${missing.join(", ")}. Configure them in .env.local.`
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url!);
  } catch {
    throw new Error(
      "Invalid NEXT_PUBLIC_SUPABASE_URL: must be a valid http(s) URL."
    );
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error(
      "Invalid NEXT_PUBLIC_SUPABASE_URL: protocol must be https or http."
    );
  }

  return {
    url: url!,
    publishableKey: publishableKey!,
  };
}

const INITIAL_ADMIN_EMAILS = ["admin@smartdecor.com"];

/**
 * Server-only: returns the normalized list of authorized admin email addresses.
 * Never call from browser code; ADMIN_ALLOWED_EMAILS is not exposed to clients.
 */
export function getAdminAllowedEmails(): string[] {
  if (typeof window !== "undefined") {
    throw new Error(
      "getAdminAllowedEmails() must only be called on the server."
    );
  }

  const raw = process.env.ADMIN_ALLOWED_EMAILS?.trim();
  if (!raw) {
    return INITIAL_ADMIN_EMAILS;
  }

  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Server-only: checks whether a verified email address is in the admin allowlist.
 */
export function isAuthorizedAdminEmail(
  email: string | null | undefined
): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const allowed = getAdminAllowedEmails();
  return allowed.includes(normalized);
}
