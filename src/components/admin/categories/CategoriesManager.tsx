"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  deleteCategoryAction,
  saveCategoryAction,
} from "@/app/admin/categories/actions";
import type { CategoryWithWorkCount } from "@/lib/categories/supabase";
import { slugify } from "@/lib/my-work/validation";
import styles from "./Categories.module.css";

interface CategoriesManagerProps {
  initialCategories: CategoryWithWorkCount[];
}

export function CategoriesManager({
  initialCategories,
}: CategoriesManagerProps) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<CategoryWithWorkCount | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<CategoryWithWorkCount | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    const isModalOpen = formOpen || Boolean(deleteTarget);
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [formOpen, deleteTarget]);

  function openAddForm() {
    setErrorMsg(null);
    setModalError(null);
    setSuccessMsg(null);
    setEditingCategory(null);
    setName("");
    setFormOpen(true);
  }

  function openEditForm(category: CategoryWithWorkCount) {
    setErrorMsg(null);
    setModalError(null);
    setSuccessMsg(null);
    setEditingCategory(category);
    setName(category.name);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setEditingCategory(null);
    setName("");
    setModalError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setModalError(null);
    setSuccessMsg(null);

    const trimmed = name.trim();
    if (!trimmed) {
      setModalError("Category name is required.");
      return;
    }

    const isDuplicate = initialCategories.some(
      (c) =>
        c.id !== editingCategory?.id &&
        c.name.trim().toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setModalError(`A category named "${trimmed}" already exists.`);
      return;
    }

    setSaving(true);

    try {
      const res = await saveCategoryAction({
        id: editingCategory?.id,
        name: trimmed,
      });

      if (!res.ok) {
        setModalError(res.error ?? "Could not save category.");
        return;
      }

      setSuccessMsg(res.message ?? "Category saved.");
      setFormOpen(false);
      setEditingCategory(null);
      setName("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyId(deleteTarget.id);

    try {
      const res = await deleteCategoryAction(deleteTarget.id);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Could not delete category.");
        setDeleteTarget(null);
        return;
      }

      setSuccessMsg(res.message ?? "Category deleted.");
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  const previewSlug = slugify(name);

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Categories</h1>
          <p className={styles.subtitle}>
            Organize decoration categories available when creating Works.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className={styles.primaryButton}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add Category</span>
        </button>
      </header>

      {successMsg ? (
        <div className={styles.successBox} role="status">
          {successMsg}
        </div>
      ) : null}

      {errorMsg ? (
        <div className={styles.errorBox} role="alert">
          {errorMsg}
        </div>
      ) : null}

      {initialCategories.length === 0 ? (
        <div className={styles.emptyBox}>
          <h2 className={styles.emptyTitle}>No categories yet</h2>
          <p className={styles.emptyDesc}>
            Create your first decor category so you can classify works in My
            Work.
          </p>
          {!formOpen ? (
            <button
              type="button"
              onClick={openAddForm}
              className={styles.primaryButton}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add Category</span>
            </button>
          ) : null}
        </div>
      ) : (
        <div className={styles.listCard}>
          {initialCategories.map((cat) => (
            <div key={cat.id} className={styles.row}>
              <div className={styles.rowInfo}>
                <span className={styles.rowName}>{cat.name}</span>
                <span className={styles.rowMeta}>
                  {cat.work_count}{" "}
                  {cat.work_count === 1 ? "work" : "works"}
                </span>
              </div>

              <div className={styles.rowActions}>
                <button
                  type="button"
                  onClick={() => openEditForm(cat)}
                  disabled={busyId === cat.id}
                  className={styles.smallButton}
                >
                  <Pencil size={12} aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  disabled={busyId === cat.id}
                  className={styles.dangerButton}
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 size={12} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={editingCategory ? "Edit Category" : "Add Category"}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeForm();
            }
          }}
        >
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                {editingCategory ? "Edit Category" : "Add Category"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className={styles.smallButton}
                aria-label="Close modal"
              >
                <X size={14} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.modalForm}>
              {modalError ? (
                <div className={styles.errorBox} style={{ marginBottom: 0 }} role="alert">
                  {modalError}
                </div>
              ) : null}

              <div className={styles.field}>
                <label htmlFor="category-name" className={styles.label}>
                  Category Name
                </label>
                <input
                  id="category-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Baby Shower"
                  maxLength={60}
                  required
                  autoFocus
                  disabled={saving}
                  className={styles.input}
                />
                {previewSlug ? (
                  <p className={styles.slugPreview}>Slug: {previewSlug}</p>
                ) : null}
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className={styles.secondaryButton}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={styles.primaryButton}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
          <div className={styles.confirmCard}>
            <h2 className={styles.modalTitle}>Delete Category</h2>
            {deleteTarget.work_count > 0 ? (
              <>
                <p className={styles.emptyDesc} style={{ marginBottom: "1rem" }}>
                  <strong>{deleteTarget.name}</strong> is currently assigned to{" "}
                  {deleteTarget.work_count}{" "}
                  {deleteTarget.work_count === 1 ? "work" : "works"}. Reassign
                  those works in My Work before deleting this category.
                </p>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className={styles.secondaryButton}
                >
                  Close
                </button>
              </>
            ) : (
              <>
                <p className={styles.emptyDesc} style={{ marginBottom: "1rem" }}>
                  Are you sure you want to delete{" "}
                  <strong>{deleteTarget.name}</strong>?
                </p>
                <div className={styles.rowActions}>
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
                    {busyId === deleteTarget.id
                      ? "Deleting..."
                      : "Confirm Delete"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
