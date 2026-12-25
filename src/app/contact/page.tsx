import { ContactView } from "@/components/contact/ContactView";
import { getPublicContactSettings } from "@/lib/contact/supabase";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const contact = await getPublicContactSettings();

  return <ContactView contact={contact} />;
}
