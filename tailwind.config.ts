import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      // Every colour comes from a CSS variable (see globals.css) so the site can
      // switch between the light violet theme and the dark black-and-gold one.
      colors: {
        bg: {
          DEFAULT: "rgb(var(--bg) / <alpha-value>)",
          soft: "rgb(var(--bg-soft) / <alpha-value>)",
        },
        card: "rgb(var(--card) / <alpha-value>)",
        border: {
          DEFAULT: "rgb(var(--border) / <alpha-value>)",
        },
        // Gold: main actions and money. "ink" is the text shade (darker on white).
        gold: {
          DEFAULT: "rgb(var(--gold) / <alpha-value>)",
          soft: "rgb(var(--gold-soft) / <alpha-value>)",
          ink: "rgb(var(--gold-ink) / <alpha-value>)",
        },
        // Navigation and selection.
        violet: {
          DEFAULT: "rgb(var(--violet) / <alpha-value>)",
          soft: "rgb(var(--violet-soft) / <alpha-value>)",
        },
        // Text on a violet fill, and on a gold fill.
        "on-accent": "rgb(var(--on-accent) / <alpha-value>)",
        "on-gold": "rgb(var(--on-gold) / <alpha-value>)",
        coin: "rgb(var(--coin) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          muted: "rgb(var(--ink-muted) / <alpha-value>)",
        },
        // Warning and success text, readable on both themes.
        rose: { 200: "rgb(var(--rose-200) / <alpha-value>)", 300: "rgb(var(--rose-300) / <alpha-value>)" },
        emerald: { 300: "rgb(var(--emerald-300) / <alpha-value>)" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
        names: ["var(--font-names)", "var(--font-sans)", "sans-serif"],
        brand: ["var(--font-brand)", "var(--font-display)", "sans-serif"],
      },
      boxShadow: {
        soft: "var(--shadow-card)",
      },
    },
  },
  plugins: [],
};

export default config;
