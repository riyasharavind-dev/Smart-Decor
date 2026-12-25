import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { buildTelHref, buildWhatsAppHref } from "@/lib/contact/validation";
import type { ContactSettingsData } from "@/types/contact";
import styles from "./HomeContactSection.module.css";

interface HomeContactSectionProps {
  contact: ContactSettingsData;
}

export function HomeContactSection({ contact }: HomeContactSectionProps) {
  const socials = [
    contact.instagram_url
      ? { name: "Instagram", href: contact.instagram_url }
      : null,
    contact.facebook_url
      ? { name: "Facebook", href: contact.facebook_url }
      : null,
    contact.youtube_url
      ? { name: "YouTube", href: contact.youtube_url }
      : null,
  ].filter((item): item is { name: string; href: string } => item !== null);

  const hasRightDetails = Boolean(
    contact.phone ||
      contact.email ||
      contact.address ||
      contact.google_maps_url ||
      contact.working_hours ||
      socials.length > 0
  );

  return (
    <section className={styles.section} aria-labelledby="home-contact-heading">
      <div className={styles.container}>
        <div className={styles.left}>
          <h2 id="home-contact-heading" className={styles.heading}>
            Let&apos;s Create Something Beautiful Together
          </h2>
          <p className={styles.description}>
            Have a celebration in mind? We&apos;d love to bring your vision to
            life. Get in touch with us and let&apos;s make your special moments
            unforgettable.
          </p>

          {contact.whatsapp || contact.phone ? (
            <div className={styles.actions}>
              {contact.whatsapp ? (
                <a
                  href={buildWhatsAppHref(contact.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primaryBtn}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </a>
              ) : null}

              {contact.phone ? (
                <a
                  href={buildTelHref(contact.phone)}
                  className={styles.secondaryBtn}
                >
                  <Phone size={16} aria-hidden="true" />
                  <span>Call Us</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {hasRightDetails ? (
          <div className={styles.detailsCard}>
            {contact.phone ? (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  <Phone size={13} aria-hidden="true" />
                  <span>Phone</span>
                </span>
                <a
                  href={buildTelHref(contact.phone)}
                  className={styles.detailLink}
                >
                  {contact.phone}
                </a>
              </div>
            ) : null}

            {contact.email ? (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  <Mail size={13} aria-hidden="true" />
                  <span>Email</span>
                </span>
                <a
                  href={`mailto:${contact.email}`}
                  className={styles.detailLink}
                >
                  {contact.email}
                </a>
              </div>
            ) : null}

            {contact.address || contact.google_maps_url ? (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  <MapPin size={13} aria-hidden="true" />
                  <span>Address</span>
                </span>
                {contact.address ? (
                  <p className={styles.detailText}>{contact.address}</p>
                ) : null}
                {contact.google_maps_url ? (
                  <a
                    href={contact.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.detailLink}
                  >
                    View on Google Maps
                  </a>
                ) : null}
              </div>
            ) : null}

            {contact.working_hours ? (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  <Clock size={13} aria-hidden="true" />
                  <span>Working Hours</span>
                </span>
                <p className={styles.detailText}>{contact.working_hours}</p>
              </div>
            ) : null}

            {socials.length > 0 ? (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Follow Us</span>
                <div className={styles.socials}>
                  {socials.map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialPill}
                    >
                      <span>{s.name}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
