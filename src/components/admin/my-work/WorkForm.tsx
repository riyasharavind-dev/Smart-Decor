"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, X } from "lucide-react";
import { saveWorkAction } from "@/app/admin/my-work/actions";
import { FOCAL_POINT_OPTIONS } from "@/lib/my-work/validation";
import type {
  Category,
  ImageDraftItem,
  WorkStatus,
  WorkWithRelations,
} from "@/types/my-work";
import { ImageUploader } from "./ImageUploader";
import { WorkPreviewModal } from "./WorkPreviewModal";
import styles from "./MyWork.module.css";

interface WorkFormProps {
  categories: Category[];
  initialWork?: WorkWithRelations | null;
  onCancel: () => void;
  onSaved: () => void;
}

export function WorkForm({
  categories,
  initialWork,
  onCancel,
  onSaved,
}: WorkFormProps) {
  const [title, setTitle] = useState(initialWork?.title ?? "");
  const [categoryId, setCategoryId] = useState(
    initialWork?.category_id ?? ""
  );
  const [priceInput, setPriceInput] = useState(
    initialWork ? String(initialWork.price) : ""
  );
  const [description, setDescription] = useState(
    initialWork?.description ?? ""
  );
  const [focalPoint, setFocalPoint] = useState(
    initialWork?.focal_point ?? "50% 50%"
  );
  const [isFeatured, setIsFeatured] = useState(
    initialWork?.is_featured ?? false
  );
  const [images, setImages] = useState<ImageDraftItem[]>(
    () =>
      initialWork?.images.map((img, idx) => ({
        id: img.id,
        storage_path: img.storage_path,
        previewUrl: img.signedUrl ?? "",
        is_cover: img.is_cover,
        display_order: idx,
      })) ?? []
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const initialPathsKey = (initialWork?.images ?? [])
    .map((img) => `${img.storage_path}:${img.is_cover}`)
    .join("|");
  const currentPathsKey = images
    .map((img) => `${img.storage_path}:${img.is_cover}`)
    .join("|");

  const isDirty =
    title !== (initialWork?.title ?? "") ||
    categoryId !== (initialWork?.category_id ?? "") ||
    priceInput !== (initialWork ? String(initialWork.price) : "") ||
    description !== (initialWork?.description ?? "") ||
    focalPoint !== (initialWork?.focal_point ?? "50% 50%") ||
    isFeatured !== (initialWork?.is_featured ?? false) ||
    currentPathsKey !== initialPathsKey;

  function requestClose() {
    if (saving) return;
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    onCancel();
  }

  const selectedCategoryName =
    categories.find((c) => c.id === categoryId)?.name ?? null;
  const coverImage = images.find((i) => i.is_cover) ?? images[0];
  const parsedPrice = Number(priceInput || 0);

  async function submitWithStatus(targetStatus: WorkStatus) {
    setError(null);
    setSaving(true);

    try {
      const result = await saveWorkAction({
        id: initialWork?.id,
        title,
        description,
        category_id: categoryId || null,
        price: parsedPrice,
        status: targetStatus,
        is_featured: isFeatured,
        focal_point: focalPoint,
        images: images.map((img, idx) => ({
          storage_path: img.storage_path,
          is_cover: img.is_cover,
          display_order: idx,
        })),
      });

      if (!result.ok) {
        setError(result.error ?? "Could not save work.");
        return;
      }

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save work.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={initialWork ? "Edit Work" : "New Work"}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          requestClose();
        }
      }}
    >
      <div className={styles.formModalCard}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>
              {initialWork ? "Edit Work" : "New Work"}
            </h2>
            <button
              type="button"
              onClick={requestClose}
              className={styles.smallButton}
              disabled={saving}
              aria-label="Close modal"
            >
              <X size={14} aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>

          {confirmDiscard ? (
            <div className={styles.discardBox} role="alert">
              <span>You have unsaved changes. Discard them?</span>
              <div className={styles.actionRow}>
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className={styles.smallButton}
                >
                  Keep Editing
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className={styles.dangerButton}
                >
                  Discard Changes
                </button>
              </div>
            </div>
          ) : null}

      {error ? (
        <div
          className={styles.errorBox}
          style={{ marginBottom: "1rem" }}
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div className={styles.formGrid}>
        <div className={styles.field}>
          <label htmlFor="work-title" className={styles.label}>
            Work Title
          </label>
          <input
            id="work-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Little Star Welcome"
            className={styles.input}
            disabled={saving}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="work-category" className={styles.label}>
            Category
          </label>
          {categories.length === 0 ? (
            <div className={styles.errorBox}>
              No categories exist yet.{" "}
              <Link href="/admin/categories" style={{ color: "inherit", fontWeight: 600 }}>
                Create a category
              </Link>{" "}
              before adding a work.
            </div>
          ) : (
            <select
              id="work-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={styles.select}
              required
              disabled={saving}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="work-price" className={styles.label}>
            Price (₹)
          </label>
          <input
            id="work-price"
            type="number"
            min={0}
            step="1"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            placeholder="1699"
            className={styles.input}
            disabled={saving}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="work-focal" className={styles.label}>
            Image Focal Point
          </label>
          <select
            id="work-focal"
            value={focalPoint}
            onChange={(e) => setFocalPoint(e.target.value)}
            className={styles.select}
            disabled={saving}
          >
            {FOCAL_POINT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className={`${styles.field} ${styles.fullSpan}`}>
          <label htmlFor="work-description" className={styles.label}>
            Short Description
          </label>
          <textarea
            id="work-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Soft pastel balloons for a lovely little hello."
            className={styles.textarea}
            maxLength={320}
            disabled={saving}
          />
        </div>

        <div className={`${styles.field} ${styles.fullSpan}`}>
          <label
            htmlFor="work-highlight"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              cursor: "pointer",
              fontSize: "var(--text-sm)",
              color: "var(--color-brand-charcoal)",
              fontWeight: 500,
            }}
          >
            <input
              id="work-highlight"
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              disabled={saving}
              style={{
                width: "1rem",
                height: "1rem",
                accentColor: "var(--color-brand-burgundy)",
                cursor: "pointer",
              }}
            />
            <span>Mark as Highlight</span>
          </label>
        </div>

        <div className={`${styles.field} ${styles.fullSpan}`}>
          <span className={styles.label}>Work Images</span>
          <ImageUploader
            images={images}
            focalPoint={focalPoint}
            onChange={setImages}
            disabled={saving}
          />
        </div>
      </div>

      <div className={styles.formActions}>
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className={styles.secondaryButton}
          disabled={saving}
        >
          <Eye size={15} aria-hidden="true" />
          <span>Work Preview</span>
        </button>

        <div className={styles.actionRow}>
          <button
            type="button"
            onClick={() => submitWithStatus("draft")}
            className={styles.secondaryButton}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save as Draft"}
          </button>
          <button
            type="button"
            onClick={() => submitWithStatus("published")}
            className={styles.primaryButton}
            disabled={saving}
          >
            {saving ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>

      <WorkPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={title}
        description={description}
        price={parsedPrice}
        categoryLabel={selectedCategoryName}
        imageUrl={coverImage?.previewUrl ?? null}
        focalPoint={focalPoint}
        status={initialWork?.status ?? "draft"}
      />
        </div>
      </div>
    </div>
  );
}
