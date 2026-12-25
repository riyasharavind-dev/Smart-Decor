import { CategoryCard } from "@/components/home/CategoryCard";
import type { PublicCategoryItem } from "@/lib/categories/supabase";
import styles from "./CategoriesSection.module.css";

interface CategoriesSectionProps {
  categories: PublicCategoryItem[];
}

function buildSeamlessSequence(
  items: PublicCategoryItem[],
  minCards = 8
): PublicCategoryItem[] {
  if (items.length === 0) return [];
  const result: PublicCategoryItem[] = [];
  while (result.length < minCards) {
    result.push(...items);
  }
  return result;
}

export function CategoriesSection({ categories }: CategoriesSectionProps) {
  if (categories.length === 0) {
    return null;
  }

  const rowOneSequence = buildSeamlessSequence(categories, 8);
  const rowTwoBase =
    categories.length > 1 ? [...categories].reverse() : categories;
  const rowTwoSequence = buildSeamlessSequence(rowTwoBase, 8);

  return (
    <section className={styles.section} aria-labelledby="categories-heading">
      <div className={styles.header}>
        <h2 id="categories-heading" className={styles.heading}>
          Categories
        </h2>
      </div>

      <div className={styles.rows}>
        <div className={styles.marquee}>
          <div className={`${styles.track} ${styles.trackLtr}`}>
            <div className={styles.group}>
              {rowOneSequence.map((cat, idx) => (
                <div key={`r1a-${cat.id}-${idx}`} className={styles.cardSlot}>
                  <CategoryCard name={cat.name} toneIndex={idx} />
                </div>
              ))}
            </div>
            <div className={styles.group} aria-hidden="true">
              {rowOneSequence.map((cat, idx) => (
                <div key={`r1b-${cat.id}-${idx}`} className={styles.cardSlot}>
                  <CategoryCard name={cat.name} toneIndex={idx} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.marquee}>
          <div className={`${styles.track} ${styles.trackRtl}`}>
            <div className={styles.group}>
              {rowTwoSequence.map((cat, idx) => (
                <div key={`r2a-${cat.id}-${idx}`} className={styles.cardSlot}>
                  <CategoryCard name={cat.name} toneIndex={idx + 2} />
                </div>
              ))}
            </div>
            <div className={styles.group} aria-hidden="true">
              {rowTwoSequence.map((cat, idx) => (
                <div key={`r2b-${cat.id}-${idx}`} className={styles.cardSlot}>
                  <CategoryCard name={cat.name} toneIndex={idx + 2} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
