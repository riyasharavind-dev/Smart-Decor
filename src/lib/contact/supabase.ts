import { createClient as createSupabasePublicClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import {
  DEFAULT_CONTACT_SETTINGS,
  type ContactSettingsData,
} from "@/types/contact";

const CONTACT_SELECT =
  "heading, description, phone, whatsapp, email, address, google_maps_url, instagram_url, facebook_url, youtube_url, working_hours, is_published";

export async function getPublicContactSettings(): Promise<ContactSettingsData> {
  const { url, publishableKey } = getSupabasePublicEnv();
  const supabase = createSupabasePublicClient(url, publishableKey);

  const { data, error } = await supabase
    .from("contact_settings")
    .select(CONTACT_SELECT)
    .eq("key", "default")
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_CONTACT_SETTINGS;
  }

  return data as ContactSettingsData;
}

export async function getAdminContactSettings(): Promise<ContactSettingsData> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("contact_settings")
    .select(CONTACT_SELECT)
    .eq("key", "default")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load contact settings: ${error.message}`);
  }

  return (data as ContactSettingsData | null) ?? DEFAULT_CONTACT_SETTINGS;
}
