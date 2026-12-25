import { WorkCard } from "@/components/work/WorkCard";
import type { WorkWithRelations } from "@/types/my-work";
import styles from "./WorksGallery.module.css";

interface WorksGalleryProps {
  works: WorkWithRelations[];
}

interface CategoryGroup {
  id: string;
  name: string;
  works: WorkWithRelations[];
}

function groupWorksByCategory(works: WorkWithRelations[]): CategoryGroup[] {
  const map = new Map<string, CategoryGroup>();

  for (const work of works) {
    const categoryId = work.category?.id ?? "uncategorized";
    const categoryName = work.category?.name ?? "Decor";

    const existing = map.get(categoryId);
    if (existing) {
      existing.works.push(work);
    } else {
      map.set(categoryId, {
        id: categoryId,
        name: categoryName,
        works: [work],
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export function WorksGallery({ works }: WorksGalleryProps) {
  const groups = groupWorksByCategory(works);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {groups.length === 0 ? (
          <section className={styles.emptyState} aria-label="No published works">
            <h2 className={styles.emptyTitle}>No Works Published Yet</h2>
            <p className={styles.emptyDescription}>
              Our curated decoration portfolio is being updated. Please check
              back soon for new celebration setups.
            </p>
          </section>
        ) : (
          <div className={styles.groups}>
            {groups.map((group) => (
              <section
                key={group.id}
                className={styles.categorySection}
                aria-labelledby={`category-${group.id}`}
              >
                <h2
                  id={`category-${group.id}`}
                  className={styles.categoryHeading}
                >
                  {group.name}
                </h2>

                <div className={styles.grid}>
                  {group.works.map((work) => {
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
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
