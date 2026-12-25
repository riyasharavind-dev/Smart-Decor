import { createClient as createSupabasePublicClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import type { Category } from "@/types/my-work";

export interface PublicCategoryItem {
  id: string;
  name: string;
  slug: string;
}

export async function getPublicCategoriesWithWorks(): Promise<
  PublicCategoryItem[]
> {
  const { url, publishableKey } = getSupabasePublicEnv();
  const supabase = createSupabasePublicClient(url, publishableKey);

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name");

  if (error || !data) {
    return [];
  }

  return data as PublicCategoryItem[];
}

export interface CategoryWithWorkCount extends Category {
  work_count: number;
}

/**
 * Server-only: fetches all categories and the count of works assigned to each.
 */
export async function getAdminCategoriesData(): Promise<
  CategoryWithWorkCount[]
> {
  await requireAdminSession();
  const supabase = await createClient();

  const [categoriesRes, worksRes] = await Promise.all([
    supabase.from("categories").select("id, name, slug, created_at").order("name"),
    supabase.from("works").select("category_id"),
  ]);

  if (categoriesRes.error) {
    throw new Error(`Failed to load categories: ${categoriesRes.error.message}`);
  }
  if (worksRes.error) {
    throw new Error(`Failed to load work counts: ${worksRes.error.message}`);
  }

  const counts = new Map<string, number>();
  for (const row of worksRes.data ?? []) {
    if (row.category_id) {
      counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
    }
  }

  return ((categoriesRes.data ?? []) as Category[]).map((cat) => ({
    ...cat,
    work_count: counts.get(cat.id) ?? 0,
  }));
}
