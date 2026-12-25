"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Image as ImageIcon, Info, Phone, Tags } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import styles from "./AdminShell.module.css";

interface AdminShellProps {
  adminEmail: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin/my-work", label: "My Work", icon: Briefcase },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/hero", label: "Hero Section", icon: ImageIcon },
  { href: "/admin/about", label: "About", icon: Info },
  { href: "/admin/contact", label: "Contact", icon: Phone },
] as const;

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={styles.shell}>
      <div className={styles.mobileBar}>
        <h2 className={styles.mobileBrand}>Smart Decor</h2>
        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle admin navigation"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      <aside
        className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ""}`}
      >
        <div>
          <div className={styles.brandBlock}>
            <h2 className={styles.brandTitle}>Smart Decor</h2>
            <p className={styles.brandSubtitle}>Admin Studio</p>
          </div>

          <nav className={styles.nav} aria-label="Admin navigation">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const isActive = pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`${styles.navLink} ${
                    isActive ? styles.navLinkActive : ""
                  }`}
                >
                  <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <span className={styles.userEmail} title={adminEmail}>
            {adminEmail}
          </span>
          <form action={logoutAction}>
            <button type="submit" className={styles.logoutButton}>
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className={styles.mainWrap}>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
