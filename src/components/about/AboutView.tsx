import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { WorkCard } from "@/components/work/WorkCard";
import { buildWhatsAppHref } from "@/lib/contact/validation";
import type { AboutSettingsData } from "@/types/about";
import type { WorkWithRelations } from "@/types/my-work";
import styles from "./AboutView.module.css";

interface AboutViewProps {
  settings: AboutSettingsData | null;
  selectedWorks: WorkWithRelations[];
  whatsapp: string | null;
}

export function AboutView({
  settings,
  selectedWorks,
  whatsapp,
}: AboutViewProps) {
  if (!settings) {
    return (
      <main className={styles.page}>
        <div className={styles.emptyState}>
          About Us content is currently unavailable. Please check back soon.
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      {/* Section 1: Our Story — Text LEFT, Single Image RIGHT */}
      <section
        className={styles.storyHero}
        aria-labelledby="about-story-heading"
      >
        <div
          className={`${styles.splitInner} ${
            !settings.story_image_url ? styles.singleInner : ""
          }`}
        >
          <div className={styles.textCol}>
            <p className={styles.eyebrow}>About Smart Decor</p>
            <h1 id="about-story-heading" className={styles.heroHeading}>
              {settings.story_title}
            </h1>
            <p className={styles.bodyText}>{settings.story_description}</p>
          </div>

          {settings.story_image_url ? (
            <div className={styles.mediaFrame}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.story_image_url}
                alt={settings.story_title}
                className={styles.coverImg}
              />
            </div>
          ) : null}
        </div>
      </section>

      {/* Section 2: Our Vision & Our Mission — Two Equal-Width Columns */}
      <section className={styles.vmSection} aria-label="Vision and Mission">
        <div className={styles.vmGrid}>
          <article className={styles.vmCard}>
            {settings.vision_image_url ? (
              <div className={styles.vmMedia}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.vision_image_url}
                  alt={settings.vision_title}
                  className={styles.coverImg}
                />
              </div>
            ) : null}
            <h2 className={styles.vmTitle}>{settings.vision_title}</h2>
            <p className={styles.bodyText}>{settings.vision_description}</p>
          </article>

          <article className={styles.vmCard}>
            {settings.mission_image_url ? (
              <div className={styles.vmMedia}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.mission_image_url}
                  alt={settings.mission_title}
                  className={styles.coverImg}
                />
              </div>
            ) : null}
            <h2 className={styles.vmTitle}>{settings.mission_title}</h2>
            <p className={styles.bodyText}>{settings.mission_description}</p>
          </article>
        </div>
      </section>

      {/* Section 3: Why Choose Smart Decor */}
      {settings.why_points.length > 0 ? (
        <section
          className={styles.whySection}
          aria-labelledby="about-why-heading"
        >
          <div className={styles.container}>
            <h2 id="about-why-heading" className={styles.sectionHeading}>
              {settings.why_heading}
            </h2>

            <div className={styles.whyGrid}>
              {settings.why_points.map((point, index) => (
                <article
                  key={`${point.title}-${index}`}
                  className={styles.whyCard}
                >
                  <span className={styles.whyNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className={styles.whyTitle}>{point.title}</h3>
                  <p className={styles.whyDesc}>{point.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Section 4: Our Work */}
      {selectedWorks.length > 0 ? (
        <section
          className={styles.worksSection}
          aria-labelledby="about-works-heading"
        >
          <div className={styles.container}>
            <h2 id="about-works-heading" className={styles.sectionHeading}>
              {settings.works_heading}
            </h2>

            <div className={styles.worksGrid}>
              {selectedWorks.map((work) => {
                const cover =
                  work.images.find((img) => img.is_cover) ?? work.images[0];

                return (
                  <WorkCard
                    key={work.id}
                    title={work.title}
                    description={work.description}
                    price={work.price}
                    categoryLabel={work.category?.name}
                    imageUrl={cover?.signedUrl ?? null}
                    focalPoint={work.focal_point}
                  />
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Section 5: Closing CTA */}
      <section className={styles.ctaSection} aria-labelledby="about-cta-heading">
        <div className={styles.ctaInner}>
          <h2 id="about-cta-heading" className={styles.ctaHeading}>
            {settings.cta_heading}
          </h2>
          <p className={styles.bodyText}>{settings.cta_description}</p>

          <div className={styles.ctaActions}>
            <Link href="/contact" className={styles.primaryBtn}>
              {settings.cta_button_text || "Contact Us"}
            </Link>

            {whatsapp ? (
              <a
                href={buildWhatsAppHref(whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
