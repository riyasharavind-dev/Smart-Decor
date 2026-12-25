"use server";

import { revalidatePath } from "next/cache";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import { HERO_IMAGES_BUCKET } from "@/types/hero";

export interface SaveHeroInput {
  heading: string;
  description: string;
  cta_text: string;
  image_path: string | null;
}

export interface SaveHeroResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function saveHeroAction(
  input: SaveHeroInput
): Promise<SaveHeroResult> {
  await requireAdminSession();

  const heading = input.heading.trim();
  const description = input.description.trim();
  const ctaText = input.cta_text.trim() || "Explore Our Works";

  if (!heading) {
    return { ok: false, error: "Main heading is required." };
  }
  if (heading.length > 140) {
    return {
      ok: false,
      error: "Main heading must be 140 characters or fewer.",
    };
  }
  if (!description) {
    return { ok: false, error: "Description is required." };
  }
  if (description.length > 360) {
    return {
      ok: false,
      error: "Description must be 360 characters or fewer.",
    };
  }
  if (ctaText.length > 50) {
    return {
      ok: false,
      error: "CTA button text must be 50 characters or fewer.",
    };
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("hero_section")
    .select("image_path")
    .eq("key", "default")
    .maybeSingle();

  const { error: upsertError } = await supabase.from("hero_section").upsert(
    {
      key: "default",
      heading,
      description,
      cta_text: ctaText,
      image_path: input.image_path,
      is_published: true,
    },
    { onConflict: "key" }
  );

  if (upsertError) {
    return { ok: false, error: upsertError.message };
  }

  if (existing?.image_path && existing.image_path !== input.image_path) {
    await supabase.storage
      .from(HERO_IMAGES_BUCKET)
      .remove([existing.image_path]);
  }

  revalidatePath("/");
  revalidatePath("/admin/hero");
  return { ok: true, message: "Hero section updated." };
}
