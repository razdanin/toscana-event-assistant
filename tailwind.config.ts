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
        tuscany: {
          cream: "#FAF7F0",
          cream2: "#F2EDE3",
          olive: "#4A5E3A",
          "olive-light": "#6B7C51",
          "olive-dark": "#2E3D22",
          gold: "#B8960C",
          "gold-light": "#D4AF37",
          "gold-pale": "#F5E9B8",
          brown: "#2C1810",
          "brown-light": "#5C3D2E",
          "brown-mid": "#8B5E3C",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 16px 0 rgba(44,24,16,0.08)",
        "card-hover": "0 6px 24px 0 rgba(44,24,16,0.14)",
        gold: "0 2px 12px 0 rgba(184,150,12,0.18)",
      },
      backgroundImage: {
        "tuscany-gradient":
          "linear-gradient(135deg, #FAF7F0 0%, #F2EDE3 50%, #EDE5D8 100%)",
        "gold-gradient":
          "linear-gradient(135deg, #B8960C 0%, #D4AF37 50%, #C9A84C 100%)",
        "olive-gradient":
          "linear-gradient(135deg, #2E3D22 0%, #4A5E3A 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
