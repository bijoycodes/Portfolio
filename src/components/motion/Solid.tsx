import type { ReactNode } from "react";

type SolidProps = {
  /** One slice. Called for every layer behind the front, so it must only contain decoration. */
  slice: ReactNode;
  /** Thickness in px */
  depth: number;
  /** Distance between two slices in px */
  gap?: number;
};

/** Gives a shape real thickness: many slices behind each other. The parent needs `preserve-3d`. */
export const Solid = ({ slice, depth, gap = 3 }: SolidProps) => (
  <>
    {Array.from({ length: Math.ceil(depth / gap) }, (_, i) => (
      <span
        key={i}
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ transform: `translateZ(${-(i + 1) * gap}px)` }}
        aria-hidden="true"
      >
        {slice}
      </span>
    ))}
  </>
);
