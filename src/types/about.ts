import type { WorkWithRelations } from "@/types/my-work";

export const ABOUT_IMAGES_BUCKET = "about-images";

export interface AboutPoint {
  title: string;
  description: string;
}

export interface AboutStackImage {
  path: string;
  url: string;
}

export interface HomeAboutData {
  label: string;
  heading: string;
  description: string;
  images: string[];
}

export interface AboutSettingsData {
  home_label: string;
  home_heading: string;
  home_description: string;
  home_images: AboutStackImage[];
  hero_heading: string;
  hero_description: string;
  hero_image_path: string | null;
  hero_image_url: string | null;
  story_title: string;
  story_description: string;
  story_image_path: string | null;
  story_image_url: string | null;
  vision_title: string;
  vision_description: string;
  vision_image_path: string | null;
  vision_image_url: string | null;
  mission_title: string;
  mission_description: string;
  mission_image_path: string | null;
  mission_image_url: string | null;
  why_heading: string;
  why_points: AboutPoint[];
  works_heading: string;
  selected_work_ids: string[];
  cta_heading: string;
  cta_description: string;
  cta_button_text: string;
  is_published: boolean;
}

export interface PublicAboutPageData {
  settings: AboutSettingsData | null;
  selectedWorks: WorkWithRelations[];
  whatsapp: string | null;
}

export interface AdminAboutPageData {
  settings: AboutSettingsData;
  publishedWorks: WorkWithRelations[];
  whatsapp: string | null;
}
