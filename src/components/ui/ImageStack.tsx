"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ImageStack.module.css";

export interface ImageStackItem {
  url: string;
  alt: string;
}

interface ImageStackProps {
  images: ImageStackItem[];
  align?: "right" | "left";
  fallbackLabel?: string;
}

export function ImageStack({
  images,
  align = "right",
  fallbackLabel = "Smart Decor",
}: ImageStackProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const [spread, setSpread] = useState(false);

  const visible = images.filter((img) => Boolean(img.url)).slice(0, 3);
  const alignClass =
    align === "left" ? styles.stackAlignLeft : styles.stackAlignRight;

  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setSpread(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (visible.length === 0) {
    return (
      <div className={`${styles.stack} ${alignClass}`}>
        <div className={styles.singleCard}>
          <div className={styles.placeholder}>{fallbackLabel}</div>
        </div>
      </div>
    );
  }

  if (visible.length === 1) {
    return (
      <div className={`${styles.stack} ${alignClass}`}>
        <div className={styles.singleCard}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={visible[0].url}
            alt={visible[0].alt}
            className={styles.image}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stackRef}
      className={`${styles.stack} ${alignClass} ${
        spread ? styles.stackSpread : ""
      }`}
    >
      {visible[2] ? (
        <div className={`${styles.layer} ${styles.layerThird}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={visible[2].url}
            alt={visible[2].alt}
            className={styles.image}
          />
        </div>
      ) : null}

      {visible[1] ? (
        <div className={`${styles.layer} ${styles.layerSecond}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={visible[1].url}
            alt={visible[1].alt}
            className={styles.image}
          />
        </div>
      ) : null}

      <div className={`${styles.layer} ${styles.layerFront}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={visible[0].url}
          alt={visible[0].alt}
          className={styles.image}
        />
      </div>
    </div>
  );
}
