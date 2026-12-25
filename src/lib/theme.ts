export const theme = {
  colors: {
    brand: {
      burgundy: "#702B4B",
      burgundyDark: "#59213B",
      cream: "#FAF7F5",
      ivory: "#FFFFFF",
      charcoal: "#1E1B18",
      muted: "#6E6560",
    },
    background: "var(--color-background)",
    foreground: "var(--color-foreground)",
    onBrand: "var(--color-on-brand)",
  },
  fonts: {
    display: "var(--font-display)",
    sans: "var(--font-sans)",
  },
  spacing: {
    1: "var(--space-1)",
    2: "var(--space-2)",
    3: "var(--space-3)",
    4: "var(--space-4)",
    6: "var(--space-6)",
    8: "var(--space-8)",
    12: "var(--space-12)",
    16: "var(--space-16)",
  },
  radii: {
    none: "var(--radius-none)",
    sm: "var(--radius-sm)",
    md: "var(--radius-md)",
    lg: "var(--radius-lg)",
    full: "var(--radius-full)",
  },
} as const;
