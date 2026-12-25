import { AboutManager } from "@/components/admin/about/AboutManager";
import { getAdminAboutData } from "@/lib/about/supabase";

export default async function AdminAboutPage() {
  const { settings, publishedWorks, whatsapp } = await getAdminAboutData();

  return (
    <AboutManager
      initialSettings={settings}
      publishedWorks={publishedWorks}
      whatsapp={whatsapp}
    />
  );
}
