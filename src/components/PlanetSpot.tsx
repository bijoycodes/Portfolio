import { cn } from "@/lib/utils";

type PlanetSpotProps = { tone: "main" | "gold"; ring?: boolean; className: string };

/**
 * Empty space where the space canvas draws a planet, as wide as this box. A ring reaches further, to 2.25 times the width.
 * The planet has its own place in the layout, so it never lies behind text. `hidden` removes it.
 */
export const PlanetSpot = ({ tone, ring = false, className }: PlanetSpotProps) => (
  <div
    data-planet={tone}
    data-ring={ring || undefined}
    className={cn("pointer-events-none aspect-square", className)}
    aria-hidden="true"
  />
);
