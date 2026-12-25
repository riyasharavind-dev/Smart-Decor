"use client";

import { X } from "lucide-react";
import { HighlightsSection } from "@/components/home/HighlightsSection";
import type { WorkWithRelations } from "@/types/my-work";
import styles from "./MyWork.module.css";

interface HighlightsPreviewModalProps {
  open: boolean;
  onClose: () => void;
  works: WorkWithRelations[];
}

export function HighlightsPreviewModal({
  open,
  onClose,
  works,
}: HighlightsPreviewModalProps) {
  if (!open) return null;

  const highlighted = works.filter((w) => w.is_featured);
  const publishedHighlighted = highlighted.filter(
    (w) => w.status === "published"
  );
  const draftHighlighted = highlighted.filter((w) => w.status === "draft");

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Highlights Preview"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className={styles.formModalCard} style={{ maxWidth: "64rem" }}>
        <div className={styles.formHeader}>
          <div>
            <h2 className={styles.formTitle}>Highlights</h2>
            <p className={styles.subtitle}>
              Showing {publishedHighlighted.length} published{" "}
              {publishedHighlighted.length === 1 ? "work" : "works"} eligible
              for the homepage
              {draftHighlighted.length > 0
                ? ` (${draftHighlighted.length} highlighted ${
                    draftHighlighted.length === 1 ? "draft" : "drafts"
                  } hidden until published)`
                : ""}
              .
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={styles.smallButton}
            aria-label="Close homepage preview"
          >
            <X size={14} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {highlighted.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
              marginBottom: "1rem",
            }}
          >
            {highlighted.map((w) => (
              <span
                key={w.id}
                style={{
                  fontSize: "0.75rem",
                  padding: "0.25rem 0.65rem",
                  borderRadius: "9999px",
                  border: "1px solid var(--color-brand-border)",
                  backgroundColor:
                    w.status === "published"
                      ? "rgba(112, 43, 75, 0.08)"
                      : "var(--color-brand-cream)",
                  color:
                    w.status === "published"
                      ? "var(--color-brand-burgundy)"
                      : "var(--color-brand-muted)",
                }}
              >
                {w.title} ·{" "}
                {w.status === "published" ? "Published (Visible)" : "Draft (Hidden)"}
              </span>
            ))}
          </div>
        ) : null}

        {publishedHighlighted.length === 0 ? (
          <div className={styles.emptyBox}>
            <h3 className={styles.emptyTitle}>
              Our Highlights is currently hidden on the homepage
            </h3>
            <p className={styles.emptyDesc}>
              {draftHighlighted.length > 0
                ? "Publish your highlighted draft works so they appear in the Our Highlights section."
                : "Edit any published work and enable \"Mark as Highlight\" to feature it on the homepage."}
            </p>
          </div>
        ) : (
          <div
            style={{
              border: "1px solid var(--color-brand-border)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
            }}
          >
            <HighlightsSection works={publishedHighlighted} />
          </div>
        )}
      </div>
    </div>
  );
}
