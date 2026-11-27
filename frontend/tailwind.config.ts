import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0F172A",
          hover: "#1E293B",
        },
        gold: {
          DEFAULT: "#F59E0B",
          hover: "#D97706",
          tint: "#FEF3C7",
          dark: "#B45309",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          subtle: "#F8FAFC",
        },
        border: {
          DEFAULT: "#E2E8F0",
          strong: "#CBD5E1",
        },
        muted: "#475569",
      },
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 2px 8px rgba(15, 23, 42, 0.05)",
        "card-hover": "0 12px 24px -6px rgba(15, 23, 42, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
