export interface ContactSettingsData {
  heading: string;
  description: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  google_maps_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  working_hours: string | null;
  is_published: boolean;
}

export const DEFAULT_CONTACT_SETTINGS: ContactSettingsData = {
  heading: "Get in Touch",
  description: "",
  phone: null,
  whatsapp: null,
  email: null,
  address: null,
  google_maps_url: null,
  instagram_url: null,
  facebook_url: null,
  youtube_url: null,
  working_hours: null,
  is_published: true,
};
