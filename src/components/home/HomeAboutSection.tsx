import Link from "next/link";
import { ImageStack } from "@/components/ui/ImageStack";
import type { HomeAboutData } from "@/types/about";
import styles from "./HomeAboutSection.module.css";

interface HomeAboutSectionProps {
  data: HomeAboutData;
}

export function HomeAboutSection({ data }: HomeAboutSectionProps) {
  const stackImages = data.images.map((url, idx) => ({
    url,
    alt: `${data.heading} ${idx + 1}`,
  }));

  return (
    <section className={styles.section} aria-labelledby="home-about-heading">
      <div className={styles.container}>
        <div className={styles.content}>
          <p className={styles.label}>{data.label}</p>
          <h2 id="home-about-heading" className={styles.heading}>
            {data.heading}
          </h2>
          <p className={styles.description}>{data.description}</p>
          <Link href="/about" className={styles.ctaBtn}>
            Discover Our Story
          </Link>
        </div>

        <ImageStack images={stackImages} align="right" fallbackLabel="Smart Decor" />
      </div>
    </section>
  );
}
