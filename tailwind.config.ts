import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import animate from "tailwindcss-animate";

// Colours are plain CSS colours in variables, so themes can be any hex and opacity classes still work
const token = (name: string) => `color-mix(in oklab, var(${name}) calc(<alpha-value> * 100%), transparent)`;

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Archivo Variable", "Archivo", "system-ui", "sans-serif"],
      },
      colors: {
        border: token("--border"),
        input: token("--input"),
        ring: token("--ring"),
        background: token("--background"),
        foreground: token("--foreground"),
        primary: {
          DEFAULT: token("--primary"),
          foreground: token("--primary-foreground"),
        },
        secondary: {
          DEFAULT: token("--secondary"),
          foreground: token("--secondary-foreground"),
        },
        destructive: {
          DEFAULT: token("--destructive"),
          foreground: token("--destructive-foreground"),
        },
        muted: {
          DEFAULT: token("--muted"),
          foreground: token("--muted-foreground"),
        },
        accent: {
          DEFAULT: token("--accent"),
          foreground: token("--accent-foreground"),
        },
        sidebar: {
          DEFAULT: token("--card"),
          foreground: token("--foreground"),
          primary: token("--primary"),
          "primary-foreground": token("--primary-foreground"),
          accent: token("--secondary"),
          "accent-foreground": token("--foreground"),
          border: token("--border"),
          ring: token("--ring"),
        },
        main: token("--main"),
        brand: token("--brand"),
        stage: token("--stage"),
        success: {
          DEFAULT: token("--success"),
          foreground: token("--success-foreground"),
        },
        highlight: {
          DEFAULT: token("--highlight"),
          foreground: token("--highlight-foreground"),
        },
        popover: {
          DEFAULT: token("--popover"),
          foreground: token("--popover-foreground"),
        },
        card: {
          DEFAULT: token("--card"),
          foreground: token("--card-foreground"),
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    animate,
    plugin(({ addVariant }) => {
      // First screen: text beside the globe. Also on phones held sideways. The same rule is in three/scene.ts.
      addVariant("split", "@media (min-width: 1024px), (min-width: 640px) and (orientation: landscape)");
      addVariant("tablet", "@media (min-width: 768px) and (max-width: 1023px) and (orientation: portrait)");
      // Phones held sideways
      addVariant("short", "@media (max-height: 500px)");
    }),
  ],
} satisfies Config;
