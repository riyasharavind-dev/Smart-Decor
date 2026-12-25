"use server";

import { revalidatePath } from "next/cache";
import {
  validateContactForm,
  type ContactFormInput,
} from "@/lib/contact/validation";
import { createClient, requireAdminSession } from "@/lib/supabase/server";

export interface SaveContactResult {
  ok: boolean;
  message?: string;
  error?: string;
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export async function saveContactAction(
  input: ContactFormInput
): Promise<SaveContactResult> {
  await requireAdminSession();

  const validationError = validateContactForm(input);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  const supabase = await createClient();

  const { error } = await supabase.from("contact_settings").upsert(
    {
      key: "default",
      heading: input.heading.trim(),
      description: input.description.trim(),
      phone: emptyToNull(input.phone),
      whatsapp: emptyToNull(input.whatsapp),
      email: emptyToNull(input.email),
      address: emptyToNull(input.address),
      google_maps_url: emptyToNull(input.google_maps_url),
      instagram_url: emptyToNull(input.instagram_url),
      facebook_url: emptyToNull(input.facebook_url),
      youtube_url: emptyToNull(input.youtube_url),
      working_hours: emptyToNull(input.working_hours),
      is_published: true,
    },
    { onConflict: "key" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/contact");
  revalidatePath("/admin/contact");
  return { ok: true, message: "Contact details saved." };
}
