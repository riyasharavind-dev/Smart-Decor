"use client";

import { usePathname } from "next/navigation";
import styles from "./Footer.module.css";

export function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>
        © 2026 Smart Decor. All rights reserved.
      </p>
    </footer>
  );
}
