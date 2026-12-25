"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { saveAboutAction } from "@/app/admin/about/actions";
import { AboutView } from "@/components/about/AboutView";
import { generateUploadId, validateImageFile } from "@/lib/my-work/validation";
import { createClient } from "@/lib/supabase/client";
import {
  ABOUT_IMAGES_BUCKET,
  type AboutPoint,
  type AboutSettingsData,
} from "@/types/about";
import type { WorkWithRelations } from "@/types/my-work";
import styles from "./AboutManager.module.css";

interface AboutManagerProps {
  initialSettings: AboutSettingsData;
  publishedWorks: WorkWithRelations[];
  whatsapp: string | null;
}

type SingleImageTarget = "hero" | "story" | "vision" | "mission";

export function AboutManager({
  initialSettings,
  publishedWorks,
  whatsapp,
}: AboutManagerProps) {
  const router = useRouter();

  // Homepage About Section (text only; reuses Story, Vision, Mission images)
  const [homeLabel, setHomeLabel] = useState(initialSettings.home_label);
  const [homeHeading, setHomeHeading] = useState(initialSettings.home_heading);
  const [homeDescription, setHomeDescription] = useState(
    initialSettings.home_description
  );

  // Separate /about page sections (single image each)
  const [heroHeading, setHeroHeading] = useState(initialSettings.hero_heading);
  const [heroDescription, setHeroDescription] = useState(
    initialSettings.hero_description
  );
  const [heroImagePath, setHeroImagePath] = useState<string | null>(
    initialSettings.hero_image_path
  );
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(
    initialSettings.hero_image_url
  );

  const [storyTitle, setStoryTitle] = useState(initialSettings.story_title);
  const [storyDescription, setStoryDescription] = useState(
    initialSettings.story_description
  );
  const [storyImagePath, setStoryImagePath] = useState<string | null>(
    initialSettings.story_image_path
  );
  const [storyImageUrl, setStoryImageUrl] = useState<string | null>(
    initialSettings.story_image_url
  );

  const [visionTitle, setVisionTitle] = useState(initialSettings.vision_title);
  const [visionDescription, setVisionDescription] = useState(
    initialSettings.vision_description
  );
  const [visionImagePath, setVisionImagePath] = useState<string | null>(
    initialSettings.vision_image_path
  );
  const [visionImageUrl, setVisionImageUrl] = useState<string | null>(
    initialSettings.vision_image_url
  );

  const [missionTitle, setMissionTitle] = useState(
    initialSettings.mission_title
  );
  const [missionDescription, setMissionDescription] = useState(
    initialSettings.mission_description
  );
  const [missionImagePath, setMissionImagePath] = useState<string | null>(
    initialSettings.mission_image_path
  );
  const [missionImageUrl, setMissionImageUrl] = useState<string | null>(
    initialSettings.mission_image_url
  );

  const [whyHeading, setWhyHeading] = useState(initialSettings.why_heading);
  const [whyPoints, setWhyPoints] = useState<AboutPoint[]>(
    initialSettings.why_points
  );

  const [worksHeading, setWorksHeading] = useState(
    initialSettings.works_heading
  );
  const [selectedWorkIds, setSelectedWorkIds] = useState<string[]>(
    initialSettings.selected_work_ids
  );

  const [ctaHeading, setCtaHeading] = useState(initialSettings.cta_heading);
  const [ctaDescription, setCtaDescription] = useState(
    initialSettings.cta_description
  );
  const [ctaButtonText, setCtaButtonText] = useState(
    initialSettings.cta_button_text
  );

  const [uploadingTarget, setUploadingTarget] =
    useState<SingleImageTarget | null>(null);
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

  async function handleSingleImageUpload(
    target: SingleImageTarget,
    event: ChangeEvent<HTMLInputElement>
  ) {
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

    setUploadingTarget(target);
    try {
      const supabase = createClient();
      const safeExt =
        file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
        "jpg";
      const path = `${target}/${generateUploadId()}.${safeExt}`;

      const { error: uploadError } = await supabase.storage
        .from(ABOUT_IMAGES_BUCKET)
        .upload(path, file, {
          contentType: file.type || "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const localUrl = URL.createObjectURL(file);
      if (target === "hero") {
        setHeroImagePath(path);
        setHeroImageUrl(localUrl);
      } else if (target === "story") {
        setStoryImagePath(path);
        setStoryImageUrl(localUrl);
      } else if (target === "vision") {
        setVisionImagePath(path);
        setVisionImageUrl(localUrl);
      } else {
        setMissionImagePath(path);
        setMissionImageUrl(localUrl);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to upload image."
      );
    } finally {
      setUploadingTarget(null);
    }
  }

  function clearSingleImage(target: SingleImageTarget) {
    if (target === "hero") {
      setHeroImagePath(null);
      setHeroImageUrl(null);
    } else if (target === "story") {
      setStoryImagePath(null);
      setStoryImageUrl(null);
    } else if (target === "vision") {
      setVisionImagePath(null);
      setVisionImageUrl(null);
    } else {
      setMissionImagePath(null);
      setMissionImageUrl(null);
    }
  }

  function addPoint() {
    setWhyPoints((prev) => [...prev, { title: "", description: "" }]);
  }

  function updatePoint(index: number, field: keyof AboutPoint, value: string) {
    setWhyPoints((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  }

  function removePoint(index: number) {
    setWhyPoints((prev) => prev.filter((_, idx) => idx !== index));
  }

  function toggleWorkSelection(workId: string) {
    setSelectedWorkIds((prev) =>
      prev.includes(workId)
        ? prev.filter((id) => id !== workId)
        : [...prev, workId]
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    setSaving(true);

    try {
      const res = await saveAboutAction({
        home_label: homeLabel,
        home_heading: homeHeading,
        home_description: homeDescription,
        hero_heading: heroHeading,
        hero_description: heroDescription,
        hero_image_path: heroImagePath,
        story_title: storyTitle,
        story_description: storyDescription,
        story_image_path: storyImagePath,
        vision_title: visionTitle,
        vision_description: visionDescription,
        vision_image_path: visionImagePath,
        mission_title: missionTitle,
        mission_description: missionDescription,
        mission_image_path: missionImagePath,
        why_heading: whyHeading,
        why_points: whyPoints,
        works_heading: worksHeading,
        selected_work_ids: selectedWorkIds,
        cta_heading: ctaHeading,
        cta_description: ctaDescription,
        cta_button_text: ctaButtonText,
      });

      if (!res.ok) {
        setErrorMsg(res.error ?? "Could not save About Us content.");
        return;
      }

      setSuccessMsg(res.message ?? "About Us content saved.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const previewSettings: AboutSettingsData = {
    home_label: homeLabel,
    home_heading: homeHeading,
    home_description: homeDescription,
    home_images: [],
    hero_heading: heroHeading,
    hero_description: heroDescription,
    hero_image_path: heroImagePath,
    hero_image_url: heroImageUrl,
    story_title: storyTitle,
    story_description: storyDescription,
    story_image_path: storyImagePath,
    story_image_url: storyImageUrl,
    vision_title: visionTitle,
    vision_description: visionDescription,
    vision_image_path: visionImagePath,
    vision_image_url: visionImageUrl,
    mission_title: missionTitle,
    mission_description: missionDescription,
    mission_image_path: missionImagePath,
    mission_image_url: missionImageUrl,
    why_heading: whyHeading,
    why_points: whyPoints,
    works_heading: worksHeading,
    selected_work_ids: selectedWorkIds,
    cta_heading: ctaHeading,
    cta_description: ctaDescription,
    cta_button_text: ctaButtonText,
    is_published: true,
  };

  const previewWorks = publishedWorks.filter((w) =>
    selectedWorkIds.includes(w.id)
  );

  function renderSingleImageField(
    target: SingleImageTarget,
    label: string,
    previewUrl: string | null
  ) {
    return (
      <div className={styles.field}>
        <span className={styles.label}>{label} (Single Image)</span>
        <div className={styles.uploadBox}>
          <div className={styles.uploadControls}>
            <label className={styles.fileInputLabel}>
              <ImagePlus size={14} aria-hidden="true" />
              <span>
                {uploadingTarget === target
                  ? "Uploading..."
                  : previewUrl
                  ? "Replace Image"
                  : "Upload Image"}
              </span>
              <input
                type="file"
                accept="image/*"
                disabled={saving || Boolean(uploadingTarget)}
                onChange={(e) => handleSingleImageUpload(target, e)}
                className={styles.hiddenInput}
              />
            </label>

            {previewUrl ? (
              <button
                type="button"
                onClick={() => clearSingleImage(target)}
                disabled={saving || Boolean(uploadingTarget)}
                className={styles.dangerButton}
              >
                <Trash2 size={12} aria-hidden="true" />
                <span>Remove</span>
              </button>
            ) : (
              <span className={styles.uploadHint}>
                JPEG, PNG, WebP, HEIC, AVIF up to 10 MB
              </span>
            )}
          </div>

          {previewUrl ? (
            <div className={styles.previewMedia}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={`${label} preview`}
                className={styles.previewImg}
              />
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>About Us</h1>
          <p className={styles.subtitle}>
            Manage the homepage About image stack and the separate /about page
            sections.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            disabled={saving || Boolean(uploadingTarget)}
            className={styles.secondaryButton}
          >
            <Eye size={15} aria-hidden="true" />
            <span>Preview /about</span>
          </button>
          <button
            type="submit"
            form="about-form"
            disabled={saving || Boolean(uploadingTarget)}
            className={styles.primaryButton}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </header>

      <form id="about-form" onSubmit={handleSubmit} className={styles.form}>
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

        {/* Homepage About Section */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>Homepage About Section</h2>
          <p className={styles.uploadHint}>
            The homepage layered image stack automatically reuses your Our Story
            (#1), Our Vision (#2), and Our Mission (#3) images below.
          </p>
          <div className={styles.field}>
            <label htmlFor="about-home-label" className={styles.label}>
              Small Label
            </label>
            <input
              id="about-home-label"
              type="text"
              value={homeLabel}
              onChange={(e) => setHomeLabel(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-home-heading" className={styles.label}>
              Heading
            </label>
            <input
              id="about-home-heading"
              type="text"
              value={homeHeading}
              onChange={(e) => setHomeHeading(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-home-desc" className={styles.label}>
              Short Description
            </label>
            <textarea
              id="about-home-desc"
              value={homeDescription}
              onChange={(e) => setHomeDescription(e.target.value)}
              required
              disabled={saving}
              className={styles.textarea}
            />
          </div>
        </section>

        {/* 1. About Hero */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>1. About Hero (/about)</h2>
          <div className={styles.field}>
            <label htmlFor="about-hero-heading" className={styles.label}>
              Heading
            </label>
            <input
              id="about-hero-heading"
              type="text"
              value={heroHeading}
              onChange={(e) => setHeroHeading(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-hero-desc" className={styles.label}>
              Description
            </label>
            <textarea
              id="about-hero-desc"
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              required
              disabled={saving}
              className={styles.textarea}
            />
          </div>

          {renderSingleImageField("hero", "About Hero Image", heroImageUrl)}
        </section>

        {/* 2. Our Story */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>2. Our Story (/about)</h2>
          <div className={styles.field}>
            <label htmlFor="about-story-title" className={styles.label}>
              Section Title
            </label>
            <input
              id="about-story-title"
              type="text"
              value={storyTitle}
              onChange={(e) => setStoryTitle(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-story-desc" className={styles.label}>
              Story Description
            </label>
            <textarea
              id="about-story-desc"
              value={storyDescription}
              onChange={(e) => setStoryDescription(e.target.value)}
              required
              disabled={saving}
              className={styles.textarea}
            />
          </div>

          {renderSingleImageField("story", "Our Story Image", storyImageUrl)}
        </section>

        {/* 3. Our Vision */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>3. Our Vision (/about)</h2>
          <div className={styles.field}>
            <label htmlFor="about-vision-title" className={styles.label}>
              Title
            </label>
            <input
              id="about-vision-title"
              type="text"
              value={visionTitle}
              onChange={(e) => setVisionTitle(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-vision-desc" className={styles.label}>
              Description
            </label>
            <textarea
              id="about-vision-desc"
              value={visionDescription}
              onChange={(e) => setVisionDescription(e.target.value)}
              required
              disabled={saving}
              className={styles.textarea}
            />
          </div>

          {renderSingleImageField("vision", "Our Vision Image", visionImageUrl)}
        </section>

        {/* 4. Our Mission */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>4. Our Mission (/about)</h2>
          <div className={styles.field}>
            <label htmlFor="about-mission-title" className={styles.label}>
              Title
            </label>
            <input
              id="about-mission-title"
              type="text"
              value={missionTitle}
              onChange={(e) => setMissionTitle(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-mission-desc" className={styles.label}>
              Description
            </label>
            <textarea
              id="about-mission-desc"
              value={missionDescription}
              onChange={(e) => setMissionDescription(e.target.value)}
              required
              disabled={saving}
              className={styles.textarea}
            />
          </div>

          {renderSingleImageField(
            "mission",
            "Our Mission Image",
            missionImageUrl
          )}
        </section>

        {/* 5. Why Choose Smart Decor */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>5. Why Choose Smart Decor</h2>
          <div className={styles.field}>
            <label htmlFor="about-why-heading" className={styles.label}>
              Section Heading
            </label>
            <input
              id="about-why-heading"
              type="text"
              value={whyHeading}
              onChange={(e) => setWhyHeading(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          {whyPoints.map((point, idx) => (
            <div key={idx} className={styles.pointCard}>
              <div className={styles.pointHeader}>
                <span>Point {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removePoint(idx)}
                  disabled={saving}
                  className={styles.dangerButton}
                >
                  <Trash2 size={12} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
              <input
                type="text"
                value={point.title}
                onChange={(e) => updatePoint(idx, "title", e.target.value)}
                placeholder="Point title"
                disabled={saving}
                className={styles.input}
              />
              <textarea
                value={point.description}
                onChange={(e) =>
                  updatePoint(idx, "description", e.target.value)
                }
                placeholder="Point description"
                disabled={saving}
                className={styles.textarea}
                style={{ minHeight: "3.5rem" }}
              />
            </div>
          ))}

          <div>
            <button
              type="button"
              onClick={addPoint}
              disabled={saving}
              className={styles.secondaryButton}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add Point</span>
            </button>
          </div>
        </section>

        {/* 6. Our Work */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>6. Our Work</h2>
          <div className={styles.field}>
            <label htmlFor="about-works-heading" className={styles.label}>
              Section Heading
            </label>
            <input
              id="about-works-heading"
              type="text"
              value={worksHeading}
              onChange={(e) => setWorksHeading(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          {publishedWorks.length === 0 ? (
            <p className={styles.uploadHint}>
              No published works available yet. Publish works in My Work to
              select them here.
            </p>
          ) : (
            <div className={styles.worksPicker}>
              {publishedWorks.map((work) => {
                const cover =
                  work.images.find((i) => i.is_cover) ?? work.images[0];
                const checked = selectedWorkIds.includes(work.id);

                return (
                  <label key={work.id} className={styles.workOption}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleWorkSelection(work.id)}
                      disabled={saving}
                    />
                    {cover?.signedUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover.signedUrl}
                        alt={work.title}
                        className={styles.workThumb}
                      />
                    ) : null}
                    <span>{work.title}</span>
                  </label>
                );
              })}
            </div>
          )}
        </section>

        {/* 7. Closing CTA */}
        <section className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>7. Closing CTA</h2>
          <div className={styles.field}>
            <label htmlFor="about-cta-heading" className={styles.label}>
              Heading
            </label>
            <input
              id="about-cta-heading"
              type="text"
              value={ctaHeading}
              onChange={(e) => setCtaHeading(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-cta-desc" className={styles.label}>
              Description
            </label>
            <textarea
              id="about-cta-desc"
              value={ctaDescription}
              onChange={(e) => setCtaDescription(e.target.value)}
              required
              disabled={saving}
              className={styles.textarea}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="about-cta-btn" className={styles.label}>
              Button Text
            </label>
            <input
              id="about-cta-btn"
              type="text"
              value={ctaButtonText}
              onChange={(e) => setCtaButtonText(e.target.value)}
              required
              disabled={saving}
              className={styles.input}
            />
          </div>

          <p className={styles.uploadHint}>
            WhatsApp Enquiry button automatically uses the WhatsApp number
            configured in Contact settings.
          </p>
        </section>
      </form>

      {previewOpen ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="About Page Preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPreviewOpen(false);
            }
          }}
        >
          <div className={styles.previewModal}>
            <div className={styles.previewHeader}>
              <h2 className={styles.previewTitle}>About Page Preview</h2>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className={styles.secondaryButton}
                aria-label="Close preview"
              >
                <X size={14} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <AboutView
              settings={previewSettings}
              selectedWorks={previewWorks}
              whatsapp={whatsapp}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
