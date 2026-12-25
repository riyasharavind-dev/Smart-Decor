import { SparkleIcon } from "@/components/ui/SparkleIcon";
import styles from "./AnnouncementBar.module.css";

const ANNOUNCEMENTS = [
  "Beautiful spaces, unforgettable moments",
  "Thoughtful decor, made just for you",
] as const;

export function AnnouncementBar() {
  return (
    <div className={styles.bar} role="region" aria-label="Announcement">
      <div className={styles.content}>
        <span className={styles.item}>
          <SparkleIcon className={styles.icon} />
          <span>{ANNOUNCEMENTS[0]}</span>
        </span>
        <span className={styles.separator} aria-hidden="true" />
        <span className={styles.item}>
          <span>{ANNOUNCEMENTS[1]}</span>
        </span>
      </div>
    </div>
  );
}
