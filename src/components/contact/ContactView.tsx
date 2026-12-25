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
import styles from "./ContactView.module.css";

interface ContactViewProps {
  contact: ContactSettingsData;
}

export function ContactView({ contact }: ContactViewProps) {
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

  const hasAnyDetails = Boolean(
    contact.phone ||
      contact.whatsapp ||
      contact.email ||
      contact.address ||
      contact.google_maps_url ||
      contact.working_hours ||
      socials.length > 0
  );

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.heading}>{contact.heading || "Get in Touch"}</h1>
          {contact.description ? (
            <p className={styles.description}>{contact.description}</p>
          ) : null}
        </header>

        {!hasAnyDetails ? (
          <section className={styles.emptyCard}>
            Contact details are currently being updated. Please check back
            soon.
          </section>
        ) : (
          <div className={styles.grid}>
            {contact.phone ? (
              <section className={styles.card}>
                <span className={styles.cardLabel}>
                  <Phone size={14} aria-hidden="true" />
                  <span>Phone</span>
                </span>
                <a
                  href={buildTelHref(contact.phone)}
                  className={styles.cardLink}
                >
                  {contact.phone}
                </a>
              </section>
            ) : null}

            {contact.whatsapp ? (
              <section className={styles.card}>
                <span className={styles.cardLabel}>
                  <MessageCircle size={14} aria-hidden="true" />
                  <span>WhatsApp</span>
                </span>
                <a
                  href={buildWhatsAppHref(contact.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.cardLink}
                >
                  {contact.whatsapp}
                </a>
              </section>
            ) : null}

            {contact.email ? (
              <section className={styles.card}>
                <span className={styles.cardLabel}>
                  <Mail size={14} aria-hidden="true" />
                  <span>Email</span>
                </span>
                <a
                  href={`mailto:${contact.email}`}
                  className={styles.cardLink}
                >
                  {contact.email}
                </a>
              </section>
            ) : null}

            {contact.working_hours ? (
              <section className={styles.card}>
                <span className={styles.cardLabel}>
                  <Clock size={14} aria-hidden="true" />
                  <span>Working Hours</span>
                </span>
                <p className={styles.cardValue}>{contact.working_hours}</p>
              </section>
            ) : null}

            {contact.address || contact.google_maps_url ? (
              <section className={`${styles.card} ${styles.cardFull}`}>
                <span className={styles.cardLabel}>
                  <MapPin size={14} aria-hidden="true" />
                  <span>Address</span>
                </span>
                {contact.address ? (
                  <p className={styles.cardValue}>{contact.address}</p>
                ) : null}
                {contact.google_maps_url ? (
                  <a
                    href={contact.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.mapLink}
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                ) : null}
              </section>
            ) : null}

            {socials.length > 0 ? (
              <section className={`${styles.card} ${styles.cardFull}`}>
                <span className={styles.cardLabel}>Social Media</span>
                <div className={styles.socialList}>
                  {socials.map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialPill}
                    >
                      <span>{s.name}</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </main>
  );
}
