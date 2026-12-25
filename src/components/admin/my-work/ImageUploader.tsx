"use client";

import { useState, type ChangeEvent } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import {
  WORK_IMAGES_BUCKET,
  generateUploadId,
  validateImageFile,
} from "@/lib/my-work/validation";
import { createClient } from "@/lib/supabase/client";
import type { ImageDraftItem } from "@/types/my-work";
import styles from "./MyWork.module.css";

interface ImageUploaderProps {
  images: ImageDraftItem[];
  focalPoint: string;
  onChange: (nextImages: ImageDraftItem[]) => void;
  disabled?: boolean;
}

export function ImageUploader({
  images,
  focalPoint,
  onChange,
  disabled = false,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    event.target.value = "";
    setError(null);

    for (const file of files) {
      const validationMsg = validateImageFile(file);
      if (validationMsg) {
        setError(validationMsg);
        return;
      }
    }

    setUploading(true);
    setProgress(0);

    try {
      const supabase = createClient();
      const uploadedItems: ImageDraftItem[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const safeExt =
          file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
          "jpg";
        const storagePath = `works/${generateUploadId()}.${safeExt}`;

        const { error: uploadError } = await supabase.storage
          .from(WORK_IMAGES_BUCKET)
          .upload(storagePath, file, {
            contentType: file.type || "image/jpeg",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const localPreviewUrl = URL.createObjectURL(file);
        uploadedItems.push({
          storage_path: storagePath,
          previewUrl: localPreviewUrl,
          is_cover: images.length === 0 && uploadedItems.length === 0,
          display_order: images.length + uploadedItems.length,
        });

        setProgress(Math.round(((i + 1) / files.length) * 100));
      }

      onChange([...images, ...uploadedItems]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload one or more images."
      );
    } finally {
      setUploading(false);
    }
  }

  function handleSetCover(index: number) {
    onChange(
      images.map((item, i) => ({
        ...item,
        is_cover: i === index,
      }))
    );
  }

  function handleRemove(index: number) {
    const remaining = images.filter((_, i) => i !== index);
    if (remaining.length > 0 && !remaining.some((img) => img.is_cover)) {
      remaining[0] = { ...remaining[0], is_cover: true };
    }
    onChange(
      remaining.map((img, i) => ({
        ...img,
        display_order: i,
      }))
    );
  }

  return (
    <div className={styles.uploadBox}>
      <div className={styles.uploadControls}>
        <label className={styles.fileInputLabel}>
          <ImagePlus size={15} aria-hidden="true" />
          <span>{uploading ? `Uploading ${progress}%...` : "Select Images"}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={disabled || uploading}
            onChange={handleFileSelect}
            className={styles.hiddenInput}
          />
        </label>
        <span className={styles.uploadHint}>
          Landscape 16:9 recommended · JPEG, PNG, WebP, HEIC, AVIF up to 10 MB
        </span>
      </div>

      {uploading ? (
        <div className={styles.progressTrack} aria-label="Upload progress">
          <div
            className={styles.progressFill}
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}

      {error ? (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      ) : null}

      {images.length > 0 ? (
        <div className={styles.previewGrid}>
          {images.map((img, idx) => (
            <div
              key={img.storage_path}
              className={`${styles.thumbCard} ${
                img.is_cover ? styles.thumbCardCover : ""
              }`}
            >
              <div className={styles.thumbMedia}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.previewUrl}
                  alt={`Work image ${idx + 1}`}
                  className={styles.thumbImg}
                  style={{ objectPosition: focalPoint }}
                />
              </div>
              <div className={styles.thumbActions}>
                <button
                  type="button"
                  onClick={() => handleSetCover(idx)}
                  disabled={disabled || uploading}
                  className={`${styles.coverBtn} ${
                    img.is_cover ? styles.coverBtnActive : ""
                  }`}
                >
                  <Star
                    size={11}
                    style={{ display: "inline", marginRight: 3 }}
                    aria-hidden="true"
                  />
                  {img.is_cover ? "Cover" : "Set Cover"}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  disabled={disabled || uploading}
                  className={styles.removeBtn}
                  aria-label={`Remove image ${idx + 1}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
