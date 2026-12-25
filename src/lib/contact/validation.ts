export interface ContactFormInput {
  heading: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  google_maps_url: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  working_hours: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateContactForm(input: ContactFormInput): string | null {
  const heading = input.heading.trim();
  if (!heading) {
    return "Contact page heading is required.";
  }
  if (heading.length > 120) {
    return "Contact page heading must be 120 characters or fewer.";
  }
  if (input.description.trim().length > 400) {
    return "Contact page description must be 400 characters or fewer.";
  }

  const email = input.email.trim();
  if (email && !EMAIL_REGEX.test(email)) {
    return "Please enter a valid business email address.";
  }

  const urlChecks: Array<[string, string]> = [
    [input.google_maps_url.trim(), "Google Maps URL"],
    [input.instagram_url.trim(), "Instagram URL"],
    [input.facebook_url.trim(), "Facebook URL"],
    [input.youtube_url.trim(), "YouTube URL"],
  ];

  for (const [val, label] of urlChecks) {
    if (val && !isValidHttpUrl(val)) {
      return `${label} must be a valid http(s) URL.`;
    }
  }

  return null;
}

export function buildTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

export function buildWhatsAppHref(whatsapp: string): string {
  const digits = whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}
