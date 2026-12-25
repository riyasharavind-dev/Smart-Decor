import { CategoriesGrid } from "@/components/categories/CategoriesGrid";
import { getPublicCategoriesWithWorks } from "@/lib/categories/supabase";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getPublicCategoriesWithWorks();

  return <CategoriesGrid categories={categories} />;
}
