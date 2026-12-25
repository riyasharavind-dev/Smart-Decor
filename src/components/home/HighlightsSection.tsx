import type { WorkWithRelations } from "@/types/my-work";
import styles from "./HighlightsSection.module.css";

interface HighlightsSectionProps {
  works: WorkWithRelations[];
}

export function HighlightsSection({ works }: HighlightsSectionProps) {
  const displayWorks = works.filter((work) => {
    const cover = work.images.find((img) => img.is_cover) ?? work.images[0];
    return Boolean(cover?.signedUrl);
  });

  if (displayWorks.length === 0) {
    return null;
  }

  return (
    <section className={styles.section} aria-labelledby="highlights-heading">
      <div className={styles.container}>
        <h2 id="highlights-heading" className={styles.heading}>
          Our Highlights
        </h2>

        <div className={styles.rail}>
          {displayWorks.map((work) => {
            const cover =
              work.images.find((img) => img.is_cover) ?? work.images[0];

            return (
              <div key={work.id} className={styles.card}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover!.signedUrl!}
                  alt={work.title}
                  className={styles.image}
                  style={{ objectPosition: work.focal_point || "50% 50%" }}
                  loading="lazy"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
