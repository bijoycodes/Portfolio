import { cn } from "@/lib/utils";

type PlanetSpotProps = {
  tone: "main" | "gold";
  ring?: boolean;
  moon?: boolean;
  /** How far the planet floats from the middle of the box, in px: sideways and up or down */
  drift?: [number, number];
  className: string;
};

/**
 * Empty space where the space canvas draws a planet, as wide as this box.
 * The planet floats around this place by itself, so keep `drift` plus about 30px free of text on every side.
 * A ring reaches 2.25 times the width, a moon 1.7 times. `hidden` removes the planet.
 */
export const PlanetSpot = ({ tone, ring, moon, drift = [10, 12], className }: PlanetSpotProps) => (
  <div
    data-planet={tone}
    data-ring={ring || undefined}
    data-moon={moon || undefined}
    data-drift={drift.join(",")}
    className={cn("pointer-events-none aspect-square", className)}
    aria-hidden="true"
  />
);
