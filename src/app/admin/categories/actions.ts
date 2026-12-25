"use server";

import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/my-work/validation";
import { createClient, requireAdminSession } from "@/lib/supabase/server";

export interface CategoryActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function saveCategoryAction(input: {
  id?: string;
  name: string;
}): Promise<CategoryActionResult> {
  await requireAdminSession();

  const name = input.name.trim();
  if (!name) {
    return { ok: false, error: "Category name is required." };
  }
  if (name.length > 60) {
    return {
      ok: false,
      error: "Category name must be 60 characters or fewer.",
    };
  }

  const baseSlug = slugify(name);
  if (!baseSlug) {
    return {
      ok: false,
      error: "Category name must contain at least one letter or number.",
    };
  }

  const supabase = await createClient();

  const { data: existingCategories, error: fetchError } = await supabase
    .from("categories")
    .select("id, name, slug");

  if (fetchError) {
    return { ok: false, error: fetchError.message };
  }

  const duplicateName = (existingCategories ?? []).some(
    (c) => c.id !== input.id && c.name.trim().toLowerCase() === name.toLowerCase()
  );
  if (duplicateName) {
    return {
      ok: false,
      error: `A category named "${name}" already exists.`,
    };
  }

  const usedSlugs = new Set(
    (existingCategories ?? [])
      .filter((c) => c.id !== input.id)
      .map((c) => c.slug)
  );

  let uniqueSlug = baseSlug;
  let suffix = 2;
  while (usedSlugs.has(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  if (input.id) {
    const { error: updateError } = await supabase
      .from("categories")
      .update({ name, slug: uniqueSlug })
      .eq("id", input.id);

    if (updateError) {
      return { ok: false, error: updateError.message };
    }

    revalidatePath("/admin/categories");
    revalidatePath("/admin/my-work");
    return { ok: true, message: `Updated category "${name}".` };
  }

  const { error: insertError } = await supabase
    .from("categories")
    .insert({ name, slug: uniqueSlug });

  if (insertError) {
    return { ok: false, error: insertError.message };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/admin/my-work");
  return { ok: true, message: `Added category "${name}".` };
}

export async function deleteCategoryAction(
  categoryId: string
): Promise<CategoryActionResult> {
  await requireAdminSession();

  const supabase = await createClient();

  const { count, error: countError } = await supabase
    .from("works")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  if (countError) {
    return { ok: false, error: countError.message };
  }

  if (count && count > 0) {
    return {
      ok: false,
      error:
        "This category is assigned to existing works. Reassign those works to another category before deleting.",
    };
  }

  const { error: deleteError } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId);

  if (deleteError) {
    return { ok: false, error: deleteError.message };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/admin/my-work");
  return { ok: true, message: "Category deleted." };
}
