import { WORK_IMAGES_BUCKET } from "@/lib/my-work/validation";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import type { Category, WorkImage, WorkWithRelations } from "@/types/my-work";

async function attachSignedUrls(
  works: WorkWithRelations[]
): Promise<WorkWithRelations[]> {
  const allPaths = works.flatMap((w) => w.images.map((img) => img.storage_path));

  if (allPaths.length === 0) {
    return works;
  }

  const supabase = await createClient();
  const { data } = await supabase.storage
    .from(WORK_IMAGES_BUCKET)
    .createSignedUrls(allPaths, 3600);

  const urlMap = new Map<string, string>();
  if (data) {
    for (const entry of data) {
      if (entry.path && entry.signedUrl) {
        urlMap.set(entry.path, entry.signedUrl);
      }
    }
  }

  return works.map((work) => ({
    ...work,
    images: work.images
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .map((img) => ({
        ...img,
        signedUrl: urlMap.get(img.storage_path),
      })),
  }));
}

interface RawWorkRow {
  id: string;
  title: string;
  slug: string;
  description: string;
  category_id: string | null;
  price: number | string;
  status: "draft" | "published";
  is_featured: boolean;
  focal_point: string;
  created_at: string;
  updated_at: string;
  category: Category | null;
  images: WorkImage[] | null;
}

function normalizeWorks(rows: RawWorkRow[]): WorkWithRelations[] {
  return rows.map((row) => ({
    ...row,
    price: Number(row.price),
    images: row.images ?? [],
  }));
}

/**
 * Server-only: fetches all categories and works (draft + published) for the admin studio.
 */
export async function getAdminMyWorkData(): Promise<{
  categories: Category[];
  works: WorkWithRelations[];
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const [categoriesRes, worksRes] = await Promise.all([
    supabase.from("categories").select("id, name, slug, created_at").order("name"),
    supabase
      .from("works")
      .select(
        `
        id, title, slug, description, category_id, price, status, is_featured, focal_point, created_at, updated_at,
        category:categories (id, name, slug, created_at),
        images:work_images (id, work_id, storage_path, is_cover, display_order, created_at)
      `
      )
      .order("created_at", { ascending: false }),
  ]);

  if (categoriesRes.error) {
    throw new Error(`Failed to load categories: ${categoriesRes.error.message}`);
  }
  if (worksRes.error) {
    throw new Error(`Failed to load works: ${worksRes.error.message}`);
  }

  const normalized = normalizeWorks(
    (worksRes.data ?? []) as unknown as RawWorkRow[]
  );
  const works = await attachSignedUrls(normalized);

  return {
    categories: (categoriesRes.data ?? []) as Category[],
    works,
  };
}

/**
 * Public helper: fetches only published works and their signed image URLs.
 */
export async function getPublishedWorks(): Promise<WorkWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("works")
    .select(
      `
      id, title, slug, description, category_id, price, status, is_featured, focal_point, created_at, updated_at,
      category:categories (id, name, slug, created_at),
      images:work_images (id, work_id, storage_path, is_cover, display_order, created_at)
    `
    )
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load published works: ${error.message}`);
  }

  const normalized = normalizeWorks(
    (data ?? []) as unknown as RawWorkRow[]
  );
  return attachSignedUrls(normalized);
}

/**
 * Public helper: fetches only published works marked as highlights (is_featured = true).
 */
export async function getPublishedHighlightWorks(): Promise<
  WorkWithRelations[]
> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("works")
    .select(
      `
      id, title, slug, description, category_id, price, status, is_featured, focal_point, created_at, updated_at,
      category:categories (id, name, slug, created_at),
      images:work_images (id, work_id, storage_path, is_cover, display_order, created_at)
    `
    )
    .eq("status", "published")
    .eq("is_featured", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load highlighted works: ${error.message}`);
  }

  const normalized = normalizeWorks(
    (data ?? []) as unknown as RawWorkRow[]
  );
  return attachSignedUrls(normalized);
}
