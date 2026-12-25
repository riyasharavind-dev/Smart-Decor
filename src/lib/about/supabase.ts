import { createClient as createSupabasePublicClient } from "@supabase/supabase-js";
import { getPublicContactSettings } from "@/lib/contact/supabase";
import { getSupabasePublicEnv } from "@/lib/env";
import { getPublishedWorks } from "@/lib/my-work/supabase";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import {
  ABOUT_IMAGES_BUCKET,
  type AboutPoint,
  type AboutSettingsData,
  type AboutStackImage,
  type AdminAboutPageData,
  type HomeAboutData,
  type PublicAboutPageData,
} from "@/types/about";

const ABOUT_SELECT =
  "home_label, home_heading, home_description, home_image_path, home_image_paths, hero_heading, hero_description, hero_image_path, story_title, story_description, story_image_path, vision_title, vision_description, vision_image_path, mission_title, mission_description, mission_image_path, why_heading, why_points, works_heading, selected_work_ids, cta_heading, cta_description, cta_button_text, is_published";

interface RawAboutRow {
  home_label: string;
  home_heading: string;
  home_description: string;
  home_image_path: string | null;
  home_image_paths: string[] | null;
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
  why_points: unknown;
  works_heading: string;
  selected_work_ids: string[] | null;
  cta_heading: string;
  cta_description: string;
  cta_button_text: string;
  is_published: boolean;
}

function normalizePoints(raw: unknown): AboutPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { title: unknown; description: unknown } =>
        Boolean(item) && typeof item === "object"
    )
    .map((item) => ({
      title: String(item.title ?? ""),
      description: String(item.description ?? ""),
    }));
}

function normalizePaths(
  paths: string[] | null,
  legacyPath: string | null
): string[] {
  if (paths && paths.length > 0) {
    return paths;
  }
  return legacyPath ? [legacyPath] : [];
}

async function resolveSignedAboutUrls(
  paths: Array<string | null>
): Promise<Map<string, string>> {
  const uniquePaths = Array.from(
    new Set(paths.filter((p): p is string => Boolean(p)))
  );
  const map = new Map<string, string>();
  if (uniquePaths.length === 0) return map;

  const { url, publishableKey } = getSupabasePublicEnv();
  const supabase = createSupabasePublicClient(url, publishableKey);
  const { data } = await supabase.storage
    .from(ABOUT_IMAGES_BUCKET)
    .createSignedUrls(uniquePaths, 3600);

  if (data) {
    for (const entry of data) {
      if (entry.path && entry.signedUrl) {
        map.set(entry.path, entry.signedUrl);
      }
    }
  }
  return map;
}

function toStackImages(
  paths: string[],
  urlMap: Map<string, string>
): AboutStackImage[] {
  return paths
    .map((path) => ({
      path,
      url: urlMap.get(path) ?? "",
    }))
    .filter((item) => Boolean(item.url));
}

async function mapAboutRow(row: RawAboutRow): Promise<AboutSettingsData> {
  const homePaths = normalizePaths(row.home_image_paths, row.home_image_path);

  const urlMap = await resolveSignedAboutUrls([
    ...homePaths,
    row.hero_image_path,
    row.story_image_path,
    row.vision_image_path,
    row.mission_image_path,
  ]);

  return {
    home_label: row.home_label,
    home_heading: row.home_heading,
    home_description: row.home_description,
    home_images: toStackImages(homePaths, urlMap),
    hero_heading: row.hero_heading,
    hero_description: row.hero_description,
    hero_image_path: row.hero_image_path ?? null,
    hero_image_url: row.hero_image_path
      ? urlMap.get(row.hero_image_path) ?? null
      : null,
    story_title: row.story_title,
    story_description: row.story_description,
    story_image_path: row.story_image_path ?? null,
    story_image_url: row.story_image_path
      ? urlMap.get(row.story_image_path) ?? null
      : null,
    vision_title: row.vision_title,
    vision_description: row.vision_description,
    vision_image_path: row.vision_image_path ?? null,
    vision_image_url: row.vision_image_path
      ? urlMap.get(row.vision_image_path) ?? null
      : null,
    mission_title: row.mission_title,
    mission_description: row.mission_description,
    mission_image_path: row.mission_image_path ?? null,
    mission_image_url: row.mission_image_path
      ? urlMap.get(row.mission_image_path) ?? null
      : null,
    why_heading: row.why_heading,
    why_points: normalizePoints(row.why_points),
    works_heading: row.works_heading,
    selected_work_ids: row.selected_work_ids ?? [],
    cta_heading: row.cta_heading,
    cta_description: row.cta_description,
    cta_button_text: row.cta_button_text,
    is_published: row.is_published,
  };
}

export async function getPublicAboutData(): Promise<PublicAboutPageData> {
  const { url, publishableKey } = getSupabasePublicEnv();
  const supabase = createSupabasePublicClient(url, publishableKey);

  const [aboutRes, contact, allPublishedWorks] = await Promise.all([
    supabase
      .from("about_settings")
      .select(ABOUT_SELECT)
      .eq("key", "default")
      .eq("is_published", true)
      .maybeSingle(),
    getPublicContactSettings(),
    getPublishedWorks(),
  ]);

  if (aboutRes.error || !aboutRes.data) {
    return {
      settings: null,
      selectedWorks: [],
      whatsapp: contact.whatsapp,
    };
  }

  const settings = await mapAboutRow(aboutRes.data as RawAboutRow);
  const selectedSet = new Set(settings.selected_work_ids);
  const selectedWorks = allPublishedWorks.filter((w) => selectedSet.has(w.id));

  return {
    settings,
    selectedWorks,
    whatsapp: contact.whatsapp,
  };
}

export async function getPublicHomeAboutData(): Promise<HomeAboutData> {
  const { url, publishableKey } = getSupabasePublicEnv();
  const supabase = createSupabasePublicClient(url, publishableKey);

  const { data } = await supabase
    .from("about_settings")
    .select(
      "home_label, home_heading, home_description, story_image_path, vision_image_path, mission_image_path"
    )
    .eq("key", "default")
    .eq("is_published", true)
    .maybeSingle();

  if (!data) {
    return {
      label: "A LITTLE ABOUT US",
      heading: "Making Every Celebration Beautiful.",
      description:
        "We turn your special moments into beautiful memories with thoughtful designs and creative decorations.",
      images: [],
    };
  }

  const orderedPaths = [
    data.story_image_path as string | null,
    data.vision_image_path as string | null,
    data.mission_image_path as string | null,
  ].filter((p): p is string => Boolean(p));

  const urlMap = await resolveSignedAboutUrls(orderedPaths);

  return {
    label: data.home_label || "A LITTLE ABOUT US",
    heading: data.home_heading || "Making Every Celebration Beautiful.",
    description:
      data.home_description ||
      "We turn your special moments into beautiful memories with thoughtful designs and creative decorations.",
    images: orderedPaths.map((p) => urlMap.get(p) ?? "").filter(Boolean),
  };
}

export async function getAdminAboutData(): Promise<AdminAboutPageData> {
  await requireAdminSession();
  const supabase = await createClient();

  const [aboutRes, publishedWorks, contact] = await Promise.all([
    supabase
      .from("about_settings")
      .select(ABOUT_SELECT)
      .eq("key", "default")
      .maybeSingle(),
    getPublishedWorks(),
    getPublicContactSettings(),
  ]);

  if (aboutRes.error) {
    throw new Error(`Failed to load about settings: ${aboutRes.error.message}`);
  }

  if (!aboutRes.data) {
    throw new Error("About settings record is missing in database.");
  }

  const settings = await mapAboutRow(aboutRes.data as RawAboutRow);

  return {
    settings,
    publishedWorks,
    whatsapp: contact.whatsapp,
  };
}
