/** @type {import('tailwindcss').Config} */
// Colours come from the CSS variables at the top of src/index.css — edit them THERE.
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: v("ink"), forest: v("forest"), brand: v("brand"), leaf: v("leaf"),
        mint: v("mint"), mist: v("mist"), paper: v("paper"), line: v("line"),
        fg: v("text"), muted: v("muted"), sun: v("sun"), sky: v("sky"), flame: v("flame"),
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ['"Space Grotesk"', "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
