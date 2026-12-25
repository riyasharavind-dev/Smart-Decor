"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, ImagePlus, Trash2, X } from "lucide-react";
import { saveHeroAction } from "@/app/admin/hero/actions";
import { HeroSection } from "@/components/home/HeroSection";
import {
  generateUploadId,
  validateImageFile,
} from "@/lib/my-work/validation";
import { createClient } from "@/lib/supabase/client";
import { HERO_IMAGES_BUCKET, type HeroSectionData } from "@/types/hero";
import styles from "./HeroManager.module.css";

interface HeroManagerProps {
  initialHero: HeroSectionData;
}

export function HeroManager({ initialHero }: HeroManagerProps) {
  const router = useRouter();
  const [heading, setHeading] = useState(initialHero.heading);
  const [description, setDescription] = useState(initialHero.description);
  const [ctaText, setCtaText] = useState(
    initialHero.cta_text || "Explore Our Works"
  );
  const [imagePath, setImagePath] = useState<string | null>(
    initialHero.image_path
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialHero.imageUrl
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!previewOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [previewOpen]);

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const validationError = validateImageFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const safeExt =
        file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
        "jpg";
      const nextPath = `hero/${generateUploadId()}.${safeExt}`;

      const { error: uploadError } = await supabase.storage
        .from(HERO_IMAGES_BUCKET)
        .upload(nextPath, file, {
          contentType: file.type || "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      setImagePath(nextPath);
      setPreviewUrl(URL.createObjectURL(file));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to upload hero image."
      );
    } finally {
      setUploading(false);
    }
  }

  function handleRemoveImage() {
    setImagePath(null);
    setPreviewUrl(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSaving(true);

    try {
      const res = await saveHeroAction({
        heading,
        description,
        cta_text: ctaText,
        image_path: imagePath,
      });

      if (!res.ok) {
        setErrorMsg(res.error ?? "Could not save hero section.");
        return;
      }

      setSuccessMsg(res.message ?? "Hero section updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Hero Section</h1>
          <p className={styles.subtitle}>
            Manage the homepage hero visual, heading, description, and CTA
            button.
          </p>
        </div>
      </header>

      <section className={styles.card}>
        <form onSubmit={handleSubmit} className={styles.form}>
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

          <div className={styles.field}>
            <label htmlFor="hero-heading" className={styles.label}>
              Main Heading
            </label>
            <input
              id="hero-heading"
              type="text"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              maxLength={140}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="hero-description" className={styles.label}>
              Description
            </label>
            <textarea
              id="hero-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={360}
              required
              disabled={saving}
              className={styles.textarea}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="hero-cta" className={styles.label}>
              CTA Button Text
            </label>
            <input
              id="hero-cta"
              type="text"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              placeholder="Explore Our Works"
              maxLength={50}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Hero Image</span>
            <div className={styles.uploadBox}>
              <div className={styles.uploadControls}>
                <label className={styles.fileInputLabel}>
                  <ImagePlus size={15} aria-hidden="true" />
                  <span>
                    {uploading
                      ? "Uploading..."
                      : previewUrl
                      ? "Replace Hero Image"
                      : "Upload Hero Image"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={saving || uploading}
                    onChange={handleImageUpload}
                    className={styles.hiddenInput}
                  />
                </label>

                {previewUrl ? (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={saving || uploading}
                    className={styles.dangerButton}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>Remove Image</span>
                  </button>
                ) : (
                  <span className={styles.uploadHint}>
                    JPEG, PNG, WebP, HEIC, AVIF up to 10 MB
                  </span>
                )}
              </div>

              {previewUrl ? (
                <div className={styles.imagePreviewWrap}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Hero background preview"
                    className={styles.imagePreview}
                  />
                </div>
              ) : null}
            </div>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              disabled={saving || uploading}
              className={styles.secondaryButton}
            >
              <Eye size={15} aria-hidden="true" />
              <span>Preview Hero</span>
            </button>

            <button
              type="submit"
              disabled={saving || uploading}
              className={styles.primaryButton}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {previewOpen ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Hero Preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPreviewOpen(false);
            }
          }}
        >
          <div className={styles.previewModal}>
            <div className={styles.previewHeader}>
              <h2 className={styles.previewTitle}>Hero Preview</h2>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className={styles.secondaryButton}
                aria-label="Close hero preview"
              >
                <X size={14} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <HeroSection
              heading={heading || "Thoughtful Decor for Unforgettable Moments"}
              description={description}
              ctaText={ctaText || "Explore Our Works"}
              imageUrl={previewUrl}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
