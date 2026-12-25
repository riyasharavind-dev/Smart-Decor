import styles from "./CategoryCard.module.css";

const TONE_CLASSES = [
  styles.tone0,
  styles.tone1,
  styles.tone2,
  styles.tone3,
  styles.tone4,
] as const;

export interface CategoryCardProps {
  name: string;
  toneIndex?: number;
}

export function CategoryCard({ name, toneIndex = 0 }: CategoryCardProps) {
  const toneClass = TONE_CLASSES[Math.abs(toneIndex) % TONE_CLASSES.length];

  return (
    <div className={`${styles.card} ${toneClass}`}>
      <h2 className={styles.name}>{name}</h2>
    </div>
  );
}
