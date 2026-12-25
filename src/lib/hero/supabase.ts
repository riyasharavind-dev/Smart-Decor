import { createClient as createSupabasePublicClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import {
  DEFAULT_HERO_CONTENT,
  HERO_IMAGES_BUCKET,
  type HeroSectionData,
} from "@/types/hero";

async function fetchPublicHeroUncached(): Promise<HeroSectionData> {
  const { url, publishableKey } = getSupabasePublicEnv();
  const supabase = createSupabasePublicClient(url, publishableKey);

  const { data, error } = await supabase
    .from("hero_section")
    .select("heading, description, cta_text, image_path, is_published")
    .eq("key", "default")
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_HERO_CONTENT;
  }

  let imageUrl: string | null = null;
  if (data.image_path) {
    const { data: signed } = await supabase.storage
      .from(HERO_IMAGES_BUCKET)
      .createSignedUrl(data.image_path, 3600);
    imageUrl = signed?.signedUrl ?? null;
  }

  return {
    heading: data.heading || DEFAULT_HERO_CONTENT.heading,
    description: data.description || DEFAULT_HERO_CONTENT.description,
    cta_text: data.cta_text || DEFAULT_HERO_CONTENT.cta_text,
    image_path: data.image_path ?? null,
    imageUrl,
    is_published: data.is_published,
  };
}

export const getPublicHeroSection = unstable_cache(
  fetchPublicHeroUncached,
  ["public-hero-section"],
  { revalidate: 60 }
);

export async function getAdminHeroSection(): Promise<HeroSectionData> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("hero_section")
    .select("heading, description, cta_text, image_path, is_published")
    .eq("key", "default")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load hero section: ${error.message}`);
  }

  if (!data) {
    return DEFAULT_HERO_CONTENT;
  }

  let imageUrl: string | null = null;
  if (data.image_path) {
    const { data: signed } = await supabase.storage
      .from(HERO_IMAGES_BUCKET)
      .createSignedUrl(data.image_path, 3600);
    imageUrl = signed?.signedUrl ?? null;
  }

  return {
    heading: data.heading,
    description: data.description,
    cta_text: data.cta_text,
    image_path: data.image_path ?? null,
    imageUrl,
    is_published: data.is_published,
  };
}
