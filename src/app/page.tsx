import { CategoriesSection } from "@/components/home/CategoriesSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HighlightsSection } from "@/components/home/HighlightsSection";
import { HomeAboutSection } from "@/components/home/HomeAboutSection";
import { HomeContactSection } from "@/components/home/HomeContactSection";
import { getPublicHomeAboutData } from "@/lib/about/supabase";
import { getPublicCategoriesWithWorks } from "@/lib/categories/supabase";
import { getPublicContactSettings } from "@/lib/contact/supabase";
import { getPublicHeroSection } from "@/lib/hero/supabase";
import { getPublishedHighlightWorks } from "@/lib/my-work/supabase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [hero, categories, highlights, homeAbout, contact] = await Promise.all(
    [
      getPublicHeroSection(),
      getPublicCategoriesWithWorks(),
      getPublishedHighlightWorks(),
      getPublicHomeAboutData(),
      getPublicContactSettings(),
    ]
  );

  return (
    <main>
      <HeroSection
        heading={hero.heading}
        description={hero.description}
        ctaText={hero.cta_text}
        imageUrl={hero.imageUrl}
      />
      <CategoriesSection categories={categories} />
      <HighlightsSection works={highlights} />
      <HomeAboutSection data={homeAbout} />
      <HomeContactSection contact={contact} />
    </main>
  );
}
