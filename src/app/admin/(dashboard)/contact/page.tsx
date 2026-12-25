import { ContactManager } from "@/components/admin/contact/ContactManager";
import { getAdminContactSettings } from "@/lib/contact/supabase";

export default async function AdminContactPage() {
  const contact = await getAdminContactSettings();

  return <ContactManager initialContact={contact} />;
}
