"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveContactAction } from "@/app/admin/contact/actions";
import { validateContactForm } from "@/lib/contact/validation";
import type { ContactSettingsData } from "@/types/contact";
import styles from "./ContactManager.module.css";

interface ContactManagerProps {
  initialContact: ContactSettingsData;
}

export function ContactManager({ initialContact }: ContactManagerProps) {
  const router = useRouter();
  const [heading, setHeading] = useState(initialContact.heading);
  const [description, setDescription] = useState(initialContact.description);
  const [phone, setPhone] = useState(initialContact.phone ?? "");
  const [whatsapp, setWhatsapp] = useState(initialContact.whatsapp ?? "");
  const [email, setEmail] = useState(initialContact.email ?? "");
  const [address, setAddress] = useState(initialContact.address ?? "");
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    initialContact.google_maps_url ?? ""
  );
  const [instagramUrl, setInstagramUrl] = useState(
    initialContact.instagram_url ?? ""
  );
  const [facebookUrl, setFacebookUrl] = useState(
    initialContact.facebook_url ?? ""
  );
  const [youtubeUrl, setYoutubeUrl] = useState(
    initialContact.youtube_url ?? ""
  );
  const [workingHours, setWorkingHours] = useState(
    initialContact.working_hours ?? ""
  );

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    const payload = {
      heading,
      description,
      phone,
      whatsapp,
      email,
      address,
      google_maps_url: googleMapsUrl,
      instagram_url: instagramUrl,
      facebook_url: facebookUrl,
      youtube_url: youtubeUrl,
      working_hours: workingHours,
    };

    const clientError = validateContactForm(payload);
    if (clientError) {
      setErrorMsg(clientError);
      return;
    }

    setSaving(true);
    try {
      const res = await saveContactAction(payload);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Could not save contact details.");
        return;
      }

      setSuccessMsg(res.message ?? "Contact details saved.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Contact</h1>
          <p className={styles.subtitle}>
            Manage Smart Decor business contact details, social links, and
            working hours.
          </p>
        </div>
      </header>

      <section className={styles.card}>
        <form onSubmit={handleSubmit} className={styles.form}>
          {successMsg ? (
            <div className={styles.successBox} role="status">
              {successMsg}
            </div>
          ) : null}

          {errorMsg ? (
            <div className={styles.errorBox} role="alert">
              {errorMsg}
            </div>
          ) : null}

          <div className={styles.grid}>
            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label htmlFor="contact-heading" className={styles.label}>
                Contact Page Heading
              </label>
              <input
                id="contact-heading"
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                maxLength={120}
                required
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label htmlFor="contact-description" className={styles.label}>
                Contact Page Description
              </label>
              <textarea
                id="contact-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={400}
                disabled={saving}
                className={styles.textarea}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-phone" className={styles.label}>
                Business Phone Number
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-whatsapp" className={styles.label}>
                WhatsApp Number
              </label>
              <input
                id="contact-whatsapp"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+91 98765 43210"
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-email" className={styles.label}>
                Business Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hello@smartdecor.com"
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-hours" className={styles.label}>
                Business Working Hours
              </label>
              <input
                id="contact-hours"
                type="text"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                placeholder="Mon – Sat, 9:30 AM – 8:00 PM"
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label htmlFor="contact-address" className={styles.label}>
                Business Address
              </label>
              <textarea
                id="contact-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={saving}
                className={styles.textarea}
              />
            </div>

            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label htmlFor="contact-maps" className={styles.label}>
                Google Maps URL
              </label>
              <input
                id="contact-maps"
                type="url"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-instagram" className={styles.label}>
                Instagram URL
              </label>
              <input
                id="contact-instagram"
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-facebook" className={styles.label}>
                Facebook URL
              </label>
              <input
                id="contact-facebook"
                type="url"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                placeholder="https://facebook.com/..."
                disabled={saving}
                className={styles.input}
              />
            </div>

            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label htmlFor="contact-youtube" className={styles.label}>
                YouTube URL
              </label>
              <input
                id="contact-youtube"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                disabled={saving}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.actions}>
            <button
              type="submit"
              disabled={saving}
              className={styles.primaryButton}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
