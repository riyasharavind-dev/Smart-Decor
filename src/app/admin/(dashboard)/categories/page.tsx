import { CategoriesManager } from "@/components/admin/categories/CategoriesManager";
import { getAdminCategoriesData } from "@/lib/categories/supabase";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategoriesData();

  return <CategoriesManager initialCategories={categories} />;
}
