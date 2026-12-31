import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { profile } from "@/data";
import { bar, box, letters } from "@/lib/wordmark";

const links = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "WordPress.org", href: profile.wordpress },
  { label: "Facebook", href: profile.facebook },
];

const spring = { type: "spring", stiffness: 120, damping: 14 } as const;

export const Footer = () => (
  <footer className="overflow-hidden pb-24 pt-16 lg:pb-10 lg:pt-24">
    <div className="wrap">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <ul className="flex flex-wrap gap-x-7 gap-y-3">
          {links.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <Magnetic>
          <a href="#top" className="group inline-flex items-center gap-2 py-2 font-semibold">
            Back to top
            <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" />
          </a>
        </Magnetic>
      </div>

      {/* The logo builds itself: letters rise, then the bar drops on to the i and the j */}
      <motion.svg
        viewBox={box.join(" ")}
        className="mt-12 w-full max-w-[24rem] overflow-visible"
        role="img"
        aria-label="Bijoy"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
      >
        {letters.map(({ char, d }, i) => (
          <motion.g
            key={char}
            variants={{ hidden: { y: 190 }, show: { y: 0 } }}
            transition={{ ...spring, delay: i * 0.07 }}
          >
            <motion.path d={d} fill="currentColor" whileHover={{ y: -12 }} transition={spring} />
          </motion.g>
        ))}
        <motion.rect
          x={bar.x}
          y={bar.y}
          width={bar.width}
          height={bar.height}
          rx={bar.radius}
          fill="var(--gold)"
          variants={{ hidden: { y: -160, opacity: 0, rotate: -30 }, show: { y: 0, opacity: 1, rotate: 0 } }}
          transition={{ type: "spring", stiffness: 160, damping: 11, delay: 0.55 }}
        />
      </motion.svg>

      <p className="mt-10 text-muted-foreground">
        © {new Date().getFullYear()} {profile.name}. Designed and built in Dhaka.
      </p>
    </div>
  </footer>
);
