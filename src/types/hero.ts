export const HERO_IMAGES_BUCKET = "hero-images";

export interface HeroSectionData {
  heading: string;
  description: string;
  cta_text: string;
  image_path: string | null;
  imageUrl: string | null;
  is_published: boolean;
}

export const DEFAULT_HERO_CONTENT: HeroSectionData = {
  heading: "Thoughtful Decor for Unforgettable Moments",
  description:
    "Curated balloon styling, floral accents, and bespoke celebration setups crafted to transform your space.",
  cta_text: "Explore Our Works",
  image_path: null,
  imageUrl: null,
  is_published: true,
};
