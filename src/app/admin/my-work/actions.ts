"use server";

import { revalidatePath } from "next/cache";
import {
  WORK_IMAGES_BUCKET,
  slugify,
  validateWorkPayload,
  type WorkPayloadInput,
} from "@/lib/my-work/validation";
import { createClient, requireAdminSession } from "@/lib/supabase/server";
import type { WorkStatus } from "@/types/my-work";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export async function saveWorkAction(
  input: WorkPayloadInput
): Promise<ActionResult> {
  await requireAdminSession();

  const validationError = validateWorkPayload(input);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  const supabase = await createClient();
  const title = input.title.trim();
  const description = input.description.trim();
  const baseSlug = slugify(title) || "work";

  let workId = input.id;

  if (workId) {
    const { error: updateError } = await supabase
      .from("works")
      .update({
        title,
        description,
        category_id: input.category_id || null,
        price: input.price,
        status: input.status,
        is_featured: Boolean(input.is_featured),
        focal_point: input.focal_point || "50% 50%",
      })
      .eq("id", workId);

    if (updateError) {
      return { ok: false, error: updateError.message };
    }

    const { data: existingImages } = await supabase
      .from("work_images")
      .select("id, storage_path")
      .eq("work_id", workId);

    const incomingPaths = new Set(input.images.map((i) => i.storage_path));
    const removedPaths = (existingImages ?? [])
      .map((img) => img.storage_path)
      .filter((path) => !incomingPaths.has(path));

    if (removedPaths.length > 0) {
      await supabase.storage.from(WORK_IMAGES_BUCKET).remove(removedPaths);
    }

    const { error: deleteImgError } = await supabase
      .from("work_images")
      .delete()
      .eq("work_id", workId);

    if (deleteImgError) {
      return { ok: false, error: deleteImgError.message };
    }
  } else {
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;
    const { data: inserted, error: insertError } = await supabase
      .from("works")
      .insert({
        title,
        slug: uniqueSlug,
        description,
        category_id: input.category_id || null,
        price: input.price,
        status: input.status,
        is_featured: Boolean(input.is_featured),
        focal_point: input.focal_point || "50% 50%",
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      return {
        ok: false,
        error: insertError?.message ?? "Failed to create work.",
      };
    }

    workId = inserted.id;
  }

  if (input.images.length > 0) {
    const hasCover = input.images.some((img) => img.is_cover);
    const rows = input.images.map((img, idx) => ({
      work_id: workId,
      storage_path: img.storage_path,
      is_cover: hasCover ? img.is_cover : idx === 0,
      display_order: idx,
    }));

    const { error: imagesError } = await supabase
      .from("work_images")
      .insert(rows);

    if (imagesError) {
      return { ok: false, error: imagesError.message };
    }
  }

  revalidatePath("/admin/my-work");
  revalidatePath("/");
  return { ok: true };
}

export async function toggleWorkStatusAction(
  workId: string,
  nextStatus: WorkStatus
): Promise<ActionResult> {
  await requireAdminSession();

  if (nextStatus !== "draft" && nextStatus !== "published") {
    return { ok: false, error: "Invalid status." };
  }

  const supabase = await createClient();

  if (nextStatus === "published") {
    const { count } = await supabase
      .from("work_images")
      .select("id", { count: "exact", head: true })
      .eq("work_id", workId);

    if (!count || count < 1) {
      return {
        ok: false,
        error: "Add at least one image before publishing this work.",
      };
    }
  }

  const { error } = await supabase
    .from("works")
    .update({ status: nextStatus })
    .eq("id", workId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/admin/my-work");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteWorkAction(workId: string): Promise<ActionResult> {
  await requireAdminSession();

  const supabase = await createClient();

  const { data: images } = await supabase
    .from("work_images")
    .select("storage_path")
    .eq("work_id", workId);

  const paths = (images ?? []).map((i) => i.storage_path);
  if (paths.length > 0) {
    await supabase.storage.from(WORK_IMAGES_BUCKET).remove(paths);
  }

  const { error } = await supabase.from("works").delete().eq("id", workId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/admin/my-work");
  revalidatePath("/");
  return { ok: true };
}

export async function toggleWorkHighlightAction(
  workId: string,
  nextFeatured: boolean
): Promise<ActionResult> {
  await requireAdminSession();

  const supabase = await createClient();
  const { error } = await supabase
    .from("works")
    .update({ is_featured: nextFeatured })
    .eq("id", workId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/admin/my-work");
  revalidatePath("/");
  return { ok: true };
}
