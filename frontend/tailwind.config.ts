import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ─── Brand Colors ──────────────────────────────────────────────────
      colors: {
        primary: {
          DEFAULT: "#2D5A27",   // Deep Ayurvedic Green
          50:  "#f0f7ee",
          100: "#d9edD4",
          200: "#b3dbaa",
          300: "#7fbe74",
          400: "#52a145",
          500: "#2D5A27",       // DEFAULT
          600: "#265021",
          700: "#1e3f1a",
          800: "#172e13",
          900: "#0f1e0c",
        },
        secondary: {
          DEFAULT: "#C9A84C",   // Gold
          50:  "#fdf8ec",
          100: "#f9eec8",
          200: "#f3dd91",
          300: "#ecca5a",
          400: "#e4bb31",
          500: "#C9A84C",       // DEFAULT
          600: "#a8872e",
          700: "#866820",
          800: "#644e17",
          900: "#43340e",
        },
        ivory: {
          DEFAULT: "#FAF6F0",   // Background Ivory
          50:  "#FAF6F0",
          100: "#f2ebe0",
          200: "#e5d7c1",
          300: "#d4be9c",
          400: "#c2a477",
          500: "#b08a52",
        },
        terracotta: {
          DEFAULT: "#C4643A",   // Accent Terracotta
          50:  "#fdf2ec",
          100: "#fae0cc",
          200: "#f4be99",
          300: "#ec9666",
          400: "#e07040",
          500: "#C4643A",       // DEFAULT
          600: "#a35030",
          700: "#813d22",
          800: "#5f2b16",
          900: "#3d190a",
        },
        // Keep Shadcn compatible CSS vars
        background: "var(--background)",
        foreground: "var(--foreground)",
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
      },

      // ─── Typography ────────────────────────────────────────────────────
      fontFamily: {
        heading: ["var(--font-playfair)", "Georgia", "serif"],
        body:    ["var(--font-inter)", "system-ui", "sans-serif"],
        sans:    ["var(--font-inter)", "system-ui", "sans-serif"],
      },

      // ─── Spacing / Radius ──────────────────────────────────────────────
      borderRadius: {
        DEFAULT: "var(--radius)",
        lg:  "var(--radius)",
        md:  "calc(var(--radius) - 2px)",
        sm:  "calc(var(--radius) - 4px)",
      },

      // ─── Custom Shadows ────────────────────────────────────────────────
      boxShadow: {
        "card":     "0 4px 24px rgba(45, 90, 39, 0.08)",
        "card-hover": "0 8px 40px rgba(45, 90, 39, 0.16)",
        "gold":     "0 4px 20px rgba(201, 168, 76, 0.24)",
      },

      // ─── Animations ────────────────────────────────────────────────────
      keyframes: {
        "fade-in": {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          "0%":   { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shimmer": {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-in":  "fade-in 0.4s ease-out",
        "slide-up": "slide-up 0.5s ease-out",
        "shimmer":  "shimmer 1.5s infinite linear",
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
  ],
};

export default config;
