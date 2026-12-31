import { cn } from "@/lib/utils";
import { bar, box, letters } from "@/lib/wordmark";

/** The flat logo. Letters take the text colour, the bar is gold unless `mono` is set. */
export const Wordmark = ({ className, mono = false }: { className?: string; mono?: boolean }) => (
  <svg viewBox={box.join(" ")} className={cn("group/mark overflow-visible", className)} aria-hidden="true">
    {letters.map(({ char, d }) => (
      <path key={char} d={d} fill="currentColor" />
    ))}
    <rect
      x={bar.x}
      y={bar.y}
      width={bar.width}
      height={bar.height}
      rx={bar.radius}
      fill={mono ? "currentColor" : "var(--gold)"}
      className="origin-center transition-transform duration-500 [transform-box:fill-box] group-hover/logo:-translate-y-2 group-hover/logo:rotate-180"
    />
  </svg>
);
