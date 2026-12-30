// The logo is a "B" made of a text cursor and two code brackets.
// Every version of it (SVG, 3D scene, favicon) is drawn from these points on a 64 x 64 grid.
export type Point = [number, number];

export const LOGO_SIZE = 64;

export const logoShapes: Record<"stem" | "top" | "bottom", Point[]> = {
  stem: [
    [5, 4],
    [18, 4],
    [18, 60],
    [5, 60],
  ],
  top: [
    [21, 4],
    [41, 4],
    [54, 16],
    [41, 28],
    [21, 28],
    [34, 16],
  ],
  bottom: [
    [21, 31],
    [42, 31],
    [59, 45.5],
    [42, 60],
    [21, 60],
    [38, 45.5],
  ],
};

export const logoColors = {
  stem: "#F2F5FF",
  top: "#3D7BFF",
  bottom: "#FFB020",
};

export const toPath = (points: Point[]) => `M${points.map((p) => p.join(" ")).join("L")}Z`;
