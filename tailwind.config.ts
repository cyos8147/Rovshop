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
      // Home hero: floating emblem, light sweeping across it, glow, tap flash and
      // the slowly scrolling columns of skin art behind it.
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-3.5%)" } },
        shine: { "0%,55%": { transform: "translateX(-160%) skewX(-20deg)" }, "85%,100%": { transform: "translateX(260%) skewX(-20deg)" } },
        glow: { "0%,100%": { opacity: "0.55", transform: "scale(0.96)" }, "50%": { opacity: "0.9", transform: "scale(1.04)" } },
        "scroll-up": { from: { transform: "translateY(0)" }, to: { transform: "translateY(-50%)" } },
        "scroll-down": { from: { transform: "translateY(-50%)" }, to: { transform: "translateY(0)" } },
        flash: {
          "0%": { filter: "brightness(1)", scale: "1" },
          "25%": { filter: "brightness(1.9) drop-shadow(0 0 24px rgba(232,182,74,0.9))", scale: "1.06" },
          "100%": { filter: "brightness(1)", scale: "1" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        shine: "shine 5s ease-in-out infinite",
        glow: "glow 4.5s ease-in-out infinite",
        "scroll-up": "scroll-up 60s linear infinite",
        "scroll-down": "scroll-down 60s linear infinite",
        flash: "flash 0.7s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
