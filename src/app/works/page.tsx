import { WorksGallery } from "@/components/work/WorksGallery";
import { getPublishedWorks } from "@/lib/my-work/supabase";

export const dynamic = "force-dynamic";

export default async function WorksPage() {
  const works = await getPublishedWorks();

  return <WorksGallery works={works} />;
}
