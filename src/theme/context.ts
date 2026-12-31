import { createContext, useContext } from "react";
import type { Mode, Palette } from "./palettes";

export type Origin = { x: number; y: number };

type Theme = {
  palette: Palette;
  mode: Mode;
  /** `origin` is the point the new colours spread from */
  setPalette: (id: string, origin?: Origin) => void;
  setMode: (mode: Mode, origin?: Origin) => void;
};

export const ThemeContext = createContext<Theme | null>(null);

export const useTheme = () => {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme needs a ThemeProvider");
  return theme;
};
