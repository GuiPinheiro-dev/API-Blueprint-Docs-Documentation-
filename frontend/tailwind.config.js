/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#f0f4ff",
          100: "#dce6ff",
          400: "#6693ff",
          500: "#4070f4",
          600: "#2f5ee0",
          700: "#2348b8",
          900: "#111d4a",
        },
        surface: "#0d1117",
        "surface-2": "#161b22",
        "surface-3": "#1f2937",
        border: "#30363d",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
    },
  },
  plugins: [],
};
