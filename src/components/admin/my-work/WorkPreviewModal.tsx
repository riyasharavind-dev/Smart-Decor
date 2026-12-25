"use client";

import { X } from "lucide-react";
import { WorkCard } from "@/components/work/WorkCard";
import type { WorkStatus } from "@/types/my-work";
import styles from "./MyWork.module.css";

interface WorkPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  price: number;
  categoryLabel?: string | null;
  imageUrl?: string | null;
  focalPoint: string;
  status: WorkStatus;
}

export function WorkPreviewModal({
  open,
  onClose,
  title,
  description,
  price,
  categoryLabel,
  imageUrl,
  focalPoint,
  status,
}: WorkPreviewModalProps) {
  if (!open) return null;

  return (
    <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Work Preview</h2>
          <button
            type="button"
            onClick={onClose}
            className={styles.smallButton}
            aria-label="Close work preview"
          >
            <X size={14} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <WorkCard
          title={title || "Untitled Work"}
          description={description || "No description provided yet."}
          price={Number.isFinite(price) ? price : 0}
          categoryLabel={categoryLabel}
          imageUrl={imageUrl}
          focalPoint={focalPoint}
          status={status}
        />
      </div>
    </div>
  );
}
