import Link from "next/link";
import { HeroImage } from "./HeroImage";
import styles from "./HeroSection.module.css";

export interface HeroSectionProps {
  heading: string;
  description: string;
  ctaText: string;
  imageUrl?: string | null;
}

export function HeroSection({
  heading,
  description,
  ctaText,
  imageUrl,
}: HeroSectionProps) {
  const hasImage = Boolean(imageUrl);

  return (
    <section
      className={`${styles.hero} ${hasImage ? styles.heroWithImage : ""}`}
      aria-label="Hero"
    >
      {hasImage ? (
        <>
          <HeroImage src={imageUrl!} alt={heading} />
          <div className={styles.scrim} aria-hidden="true" />
        </>
      ) : null}

      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.heading}>{heading}</h1>
          <p className={styles.description}>{description}</p>
          <Link href="/works" className={styles.ctaButton}>
            {ctaText || "Explore Our Works"}
          </Link>
        </div>
      </div>
    </section>
  );
}
