"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Pencil, Plus, Star, Trash2 } from "lucide-react";
import {
  deleteWorkAction,
  toggleWorkHighlightAction,
  toggleWorkStatusAction,
} from "@/app/admin/my-work/actions";
import { WorkCard } from "@/components/work/WorkCard";
import type { Category, WorkWithRelations } from "@/types/my-work";
import { HighlightsPreviewModal } from "./HighlightsPreviewModal";
import { WorkForm } from "./WorkForm";
import styles from "./MyWork.module.css";

interface MyWorkManagerProps {
  initialWorks: WorkWithRelations[];
  categories: Category[];
}

export function MyWorkManager({
  initialWorks,
  categories,
}: MyWorkManagerProps) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [highlightsPreviewOpen, setHighlightsPreviewOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"all" | "drafts">("all");
  const [editingWork, setEditingWork] =
    useState<WorkWithRelations | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<WorkWithRelations | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const draftCount = initialWorks.filter((w) => w.status === "draft").length;
  const visibleWorks =
    viewMode === "drafts"
      ? initialWorks.filter((w) => w.status === "draft")
      : initialWorks;

  useEffect(() => {
    const isModalOpen =
      formOpen || highlightsPreviewOpen || Boolean(deleteTarget);
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [formOpen, highlightsPreviewOpen, deleteTarget]);

  function openNewForm() {
    setActionError(null);
    setEditingWork(null);
    setFormOpen(true);
  }

  function openEditForm(work: WorkWithRelations) {
    setActionError(null);
    setEditingWork(work);
    setFormOpen(true);
  }

  function handleSaved() {
    setFormOpen(false);
    setEditingWork(null);
    router.refresh();
  }

  async function handleToggleStatus(work: WorkWithRelations) {
    setActionError(null);
    setBusyId(work.id);
    const nextStatus = work.status === "published" ? "draft" : "published";

    try {
      const res = await toggleWorkStatusAction(work.id, nextStatus);
      if (!res.ok) {
        setActionError(res.error ?? "Failed to update status.");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleHighlight(work: WorkWithRelations) {
    setActionError(null);
    setBusyId(work.id);

    try {
      const res = await toggleWorkHighlightAction(work.id, !work.is_featured);
      if (!res.ok) {
        setActionError(res.error ?? "Failed to update highlight.");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setActionError(null);
    setBusyId(deleteTarget.id);

    try {
      const res = await deleteWorkAction(deleteTarget.id);
      if (!res.ok) {
        setActionError(res.error ?? "Failed to delete work.");
        return;
      }
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>My Work</h1>
          <p className={styles.subtitle}>
            Create, preview, and publish Smart Decor portfolio works.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            onClick={() => setHighlightsPreviewOpen(true)}
            className={styles.secondaryButton}
          >
            <Star size={15} aria-hidden="true" />
            <span>Highlights</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === "drafts" ? "all" : "drafts"))
            }
            className={`${styles.secondaryButton} ${
              viewMode === "drafts" ? styles.draftsButtonActive : ""
            }`}
            aria-pressed={viewMode === "drafts"}
          >
            <FileText size={15} aria-hidden="true" />
            <span>
              {viewMode === "drafts" ? "All Works" : "Drafts"}
            </span>
            <span className={styles.countPill}>{draftCount}</span>
          </button>

          <button
            type="button"
            onClick={openNewForm}
            className={styles.primaryButton}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add New Work</span>
          </button>
        </div>
      </header>

      {actionError ? (
        <div
          className={styles.errorBox}
          style={{ marginBottom: "1.5rem" }}
          role="alert"
        >
          {actionError}
        </div>
      ) : null}

      {formOpen ? (
        <WorkForm
          key={editingWork?.id ?? "new"}
          categories={categories}
          initialWork={editingWork}
          onCancel={() => {
            setFormOpen(false);
            setEditingWork(null);
          }}
          onSaved={handleSaved}
        />
      ) : null}

      {visibleWorks.length === 0 ? (
        <div className={styles.emptyBox}>
          <h2 className={styles.emptyTitle}>
            {viewMode === "drafts" ? "No draft works" : "No works yet"}
          </h2>
          <p className={styles.emptyDesc}>
            {viewMode === "drafts"
              ? "All your works are published, or you haven't saved any drafts yet."
              : "Add your first decor work to upload images, set pricing, and preview how it appears in your portfolio."}
          </p>
          {viewMode === "drafts" ? (
            <button
              type="button"
              onClick={() => setViewMode("all")}
              className={styles.secondaryButton}
            >
              View All Works
            </button>
          ) : (
            <button
              type="button"
              onClick={openNewForm}
              className={styles.primaryButton}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add New Work</span>
            </button>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {visibleWorks.map((work) => {
            const cover =
              work.images.find((img) => img.is_cover) ?? work.images[0];
            const isBusy = busyId === work.id;

            return (
              <WorkCard
                key={work.id}
                title={work.title}
                description={work.description}
                price={work.price}
                categoryLabel={work.category?.name}
                imageUrl={cover?.signedUrl ?? null}
                focalPoint={work.focal_point}
                status={work.status}
                showStatusBadge
                variant="compact"
                topRightAction={
                  <button
                    type="button"
                    onClick={() => handleToggleHighlight(work)}
                    disabled={isBusy}
                    aria-label={
                      work.is_featured
                        ? `Remove ${work.title} from highlights`
                        : `Mark ${work.title} as highlight`
                    }
                    title={
                      work.is_featured
                        ? "Highlighted (click to remove)"
                        : "Mark as Highlight"
                    }
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "9999px",
                      border: "1px solid var(--color-brand-border)",
                      backgroundColor: work.is_featured
                        ? "var(--color-brand-burgundy)"
                        : "rgba(253, 253, 252, 0.92)",
                      color: work.is_featured
                        ? "#FFFFFF"
                        : "var(--color-brand-burgundy)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    <Star
                      size={13}
                      fill={work.is_featured ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  </button>
                }
                footer={
                  <div className={styles.cardActions}>
                    <div className={styles.cardActionGroup}>
                      <button
                        type="button"
                        onClick={() => openEditForm(work)}
                        disabled={isBusy}
                        className={styles.compactButton}
                      >
                        <Pencil size={11} aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(work)}
                        disabled={isBusy}
                        className={styles.compactButton}
                      >
                        {work.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(work)}
                      disabled={isBusy}
                      className={styles.compactDangerButton}
                      aria-label={`Delete ${work.title}`}
                      title="Delete"
                    >
                      <Trash2 size={11} aria-hidden="true" />
                    </button>
                  </div>
                }
              />
            );
          })}
        </div>
      )}

      {deleteTarget ? (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
          <div className={styles.confirmCard}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Delete Work</h2>
            </div>
            <p className={styles.emptyDesc} style={{ marginBottom: "1.25rem" }}>
              Are you sure you want to permanently delete{" "}
              <strong>{deleteTarget.title}</strong> and its uploaded images?
            </p>
            <div className={styles.actionRow}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={busyId === deleteTarget.id}
                className={styles.secondaryButton}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={busyId === deleteTarget.id}
                className={styles.primaryButton}
              >
                {busyId === deleteTarget.id ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <HighlightsPreviewModal
        open={highlightsPreviewOpen}
        onClose={() => setHighlightsPreviewOpen(false)}
        works={initialWorks}
      />
    </div>
  );
}
