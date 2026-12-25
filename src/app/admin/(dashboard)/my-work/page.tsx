import { MyWorkManager } from "@/components/admin/my-work/MyWorkManager";
import { getAdminMyWorkData } from "@/lib/my-work/supabase";

export default async function MyWorkPage() {
  const { categories, works } = await getAdminMyWorkData();

  return <MyWorkManager initialWorks={works} categories={categories} />;
}
