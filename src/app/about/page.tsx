import { AboutView } from "@/components/about/AboutView";
import { getPublicAboutData } from "@/lib/about/supabase";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { settings, selectedWorks, whatsapp } = await getPublicAboutData();

  return (
    <AboutView
      settings={settings}
      selectedWorks={selectedWorks}
      whatsapp={whatsapp}
    />
  );
}
