// Every colour on the site comes from these four per palette. Add a palette here and it appears in the switcher.
export type Palette = { id: string; name: string; main: string; gold: string; ink: string; paper: string };

export const palettes: Palette[] = [
  { id: "red-gold", name: "Red and gold", main: "#E5273D", gold: "#F5B301", ink: "#2A0A12", paper: "#FFF6F0" },
  { id: "blue-amber", name: "Blue and amber", main: "#2563FF", gold: "#FFB020", ink: "#0A1433", paper: "#F2F5FF" },
  { id: "green-lime", name: "Green and lime", main: "#0B8058", gold: "#A3D92B", ink: "#06281F", paper: "#F3FBF4" },
  { id: "violet-pink", name: "Violet and pink", main: "#6D3BFF", gold: "#FF5CA8", ink: "#1A0F3C", paper: "#F8F4FF" },
  { id: "teal-coral", name: "Teal and coral", main: "#0A7C88", gold: "#FF6B57", ink: "#06262E", paper: "#F0FAFA" },
  { id: "orange-blue", name: "Orange and blue", main: "#FF6A13", gold: "#5B8CFF", ink: "#15171C", paper: "#F7F7F5" },
  { id: "pink-mint", name: "Pink and mint", main: "#DB2A6B", gold: "#2CC9A0", ink: "#2B0A24", paper: "#FFF5F9" },
  { id: "graphite", name: "Graphite", main: "#4B5059", gold: "#B9BEC8", ink: "#0E0F12", paper: "#F6F7F9" },
];

export type Mode = "light" | "dark";
export const STORAGE_KEY = "bijoy-theme";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** White text on the main colour where it is readable, dark text where it is not */
const onMain = ({ main, ink }: Palette) => (1.05 / (luminance(main) + 0.05) >= 4.4 ? "#FFFFFF" : ink);

export const applyTheme = (palette: Palette, mode: Mode) => {
  const vars = {
    "--main": palette.main,
    "--gold": palette.gold,
    "--ink": palette.ink,
    "--paper": palette.paper,
    "--on-main": onMain(palette),
  };
  const root = document.documentElement;
  Object.entries(vars).forEach(([name, value]) => root.style.setProperty(name, value));
  root.classList.toggle("dark", mode === "dark");
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", mode === "dark" ? palette.ink : "#FFFFFF");
  return vars;
};
