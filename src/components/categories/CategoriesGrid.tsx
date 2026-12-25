import { CategoryCard } from "@/components/home/CategoryCard";
import type { PublicCategoryItem } from "@/lib/categories/supabase";
import styles from "./CategoriesGrid.module.css";

interface CategoriesGridProps {
  categories: PublicCategoryItem[];
}

export function CategoriesGrid({ categories }: CategoriesGridProps) {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.heading}>Categories</h1>
        </header>

        {categories.length === 0 ? (
          <section className={styles.emptyState}>
            No categories available yet.
          </section>
        ) : (
          <div className={styles.grid}>
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                name={category.name}
                toneIndex={index}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
