import { HeroManager } from "@/components/admin/hero/HeroManager";
import { getAdminHeroSection } from "@/lib/hero/supabase";

export default async function AdminHeroPage() {
  const hero = await getAdminHeroSection();

  return <HeroManager initialHero={hero} />;
}
