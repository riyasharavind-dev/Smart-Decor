import type { ReactNode } from "react";
import { formatPriceINR } from "@/lib/my-work/validation";
import type { WorkStatus } from "@/types/my-work";
import styles from "./WorkCard.module.css";

export interface WorkCardProps {
  title: string;
  description: string;
  price: number;
  categoryLabel?: string | null;
  imageUrl?: string | null;
  focalPoint?: string;
  status?: WorkStatus;
  showStatusBadge?: boolean;
  variant?: "default" | "compact";
  topRightAction?: ReactNode;
  footer?: ReactNode;
}

export function WorkCard({
  title,
  description,
  price,
  categoryLabel,
  imageUrl,
  focalPoint = "50% 50%",
  status,
  showStatusBadge = false,
  variant = "default",
  topRightAction,
  footer,
}: WorkCardProps) {
  return (
    <article
      className={`${styles.card} ${
        variant === "compact" ? styles.cardCompact : ""
      }`}
    >
      <div className={styles.mediaWrap}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={title}
            className={styles.image}
            style={{ objectPosition: focalPoint }}
            loading="lazy"
          />
        ) : (
          <div className={styles.placeholder}>No Image</div>
        )}

        {showStatusBadge && status ? (
          <span
            className={`${styles.statusPill} ${
              status === "published" ? styles.statusPublished : ""
            }`}
          >
            {status === "published" ? "Published" : "Draft"}
          </span>
        ) : null}

        {topRightAction ? (
          <div className={styles.topRightSlot}>{topRightAction}</div>
        ) : null}
      </div>

      <div className={styles.body}>
        <div className={styles.metaRow}>
          <span className={styles.category}>
            {categoryLabel?.trim() || "Decor"}
          </span>
          <span className={styles.price}>{formatPriceINR(price)}</span>
        </div>

        <h3 className={styles.title}>{title}</h3>

        {description ? (
          <p className={styles.description}>{description}</p>
        ) : null}
      </div>

      {footer ? <div className={styles.footer}>{footer}</div> : null}
    </article>
  );
}
