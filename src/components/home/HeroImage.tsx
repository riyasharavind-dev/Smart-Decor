"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./HeroSection.module.css";

interface HeroImageProps {
  src: string;
  alt: string;
}

export function HeroImage({ src, alt }: HeroImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return null;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority
      loading="eager"
      fetchPriority="high"
      sizes="100vw"
      unoptimized
      onError={() => setFailed(true)}
      className={styles.bgImage}
    />
  );
}
