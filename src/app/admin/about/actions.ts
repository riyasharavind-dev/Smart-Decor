"use server";

import { revalidatePath } from "next/cache";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import { ABOUT_IMAGES_BUCKET, type AboutPoint } from "@/types/about";

export interface SaveAboutInput {
  home_label: string;
  home_heading: string;
  home_description: string;
  hero_heading: string;
  hero_description: string;
  hero_image_path: string | null;
  story_title: string;
  story_description: string;
  story_image_path: string | null;
  vision_title: string;
  vision_description: string;
  vision_image_path: string | null;
  mission_title: string;
  mission_description: string;
  mission_image_path: string | null;
  why_heading: string;
  why_points: AboutPoint[];
  works_heading: string;
  selected_work_ids: string[];
  cta_heading: string;
  cta_description: string;
  cta_button_text: string;
}

export interface SaveAboutResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function saveAboutAction(
  input: SaveAboutInput
): Promise<SaveAboutResult> {
  await requireAdminSession();

  const requiredFields: Array<[string, string]> = [
    [input.home_label, "Homepage small label"],
    [input.home_heading, "Homepage heading"],
    [input.home_description, "Homepage short description"],
    [input.hero_heading, "About Hero heading"],
    [input.hero_description, "About Hero description"],
    [input.story_title, "Our Story title"],
    [input.story_description, "Our Story description"],
    [input.vision_title, "Our Vision title"],
    [input.vision_description, "Our Vision description"],
    [input.mission_title, "Our Mission title"],
    [input.mission_description, "Our Mission description"],
    [input.why_heading, "Why Choose Smart Decor heading"],
    [input.works_heading, "Our Work heading"],
    [input.cta_heading, "Closing CTA heading"],
    [input.cta_description, "Closing CTA description"],
    [input.cta_button_text, "Closing CTA button text"],
  ];

  for (const [val, label] of requiredFields) {
    if (!val.trim()) {
      return { ok: false, error: `${label} is required.` };
    }
  }

  const cleanedPoints = input.why_points
    .map((p) => ({
      title: p.title.trim(),
      description: p.description.trim(),
    }))
    .filter((p) => p.title || p.description);

  for (const point of cleanedPoints) {
    if (!point.title || !point.description) {
      return {
        ok: false,
        error:
          "Each Why Choose Smart Decor point needs both a title and description.",
      };
    }
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("about_settings")
    .select(
      "hero_image_path, story_image_path, vision_image_path, mission_image_path"
    )
    .eq("key", "default")
    .maybeSingle();

  const { error } = await supabase.from("about_settings").upsert(
    {
      key: "default",
      home_label: input.home_label.trim(),
      home_heading: input.home_heading.trim(),
      home_description: input.home_description.trim(),
      hero_heading: input.hero_heading.trim(),
      hero_description: input.hero_description.trim(),
      hero_image_path: input.hero_image_path,
      story_title: input.story_title.trim(),
      story_description: input.story_description.trim(),
      story_image_path: input.story_image_path,
      vision_title: input.vision_title.trim(),
      vision_description: input.vision_description.trim(),
      vision_image_path: input.vision_image_path,
      mission_title: input.mission_title.trim(),
      mission_description: input.mission_description.trim(),
      mission_image_path: input.mission_image_path,
      why_heading: input.why_heading.trim(),
      why_points: cleanedPoints,
      works_heading: input.works_heading.trim(),
      selected_work_ids: input.selected_work_ids,
      cta_heading: input.cta_heading.trim(),
      cta_description: input.cta_description.trim(),
      cta_button_text: input.cta_button_text.trim(),
      is_published: true,
    },
    { onConflict: "key" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  const nextAllPaths = new Set(
    [
      input.hero_image_path,
      input.story_image_path,
      input.vision_image_path,
      input.mission_image_path,
    ].filter((p): p is string => Boolean(p))
  );

  const prevPaths = [
    existing?.hero_image_path,
    existing?.story_image_path,
    existing?.vision_image_path,
    existing?.mission_image_path,
  ].filter((p): p is string => Boolean(p));

  const toRemove = Array.from(new Set(prevPaths)).filter(
    (p) => !nextAllPaths.has(p)
  );

  if (toRemove.length > 0) {
    await supabase.storage.from(ABOUT_IMAGES_BUCKET).remove(toRemove);
  }

  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/about");
  return { ok: true, message: "About Us content saved." };
}
