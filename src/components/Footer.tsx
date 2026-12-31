import { motion } from "framer-motion";
import { ArrowUp, Facebook, Github, Linkedin } from "lucide-react";
import { siWordpress } from "simple-icons";
import { Magnetic } from "@/components/motion/Magnetic";
import { nav, profile } from "@/data";
import { bar, box, letters } from "@/lib/wordmark";

const WordPress = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d={siWordpress.path} />
  </svg>
);

const profiles = [
  { label: "GitHub", href: profile.github, icon: Github },
  { label: "LinkedIn", href: profile.linkedin, icon: Linkedin },
  { label: "WordPress.org", href: profile.wordpress, icon: WordPress },
  { label: "Facebook", href: profile.facebook, icon: Facebook },
];

// The rest is in the header. Contact details are in the section right above.
const shown = ["portfolio", "apps", "services", "experience", "contact"];
const links = nav.filter(({ id }) => shown.includes(id));

const spring = { type: "spring", stiffness: 120, damping: 14 } as const;

/** The logo builds itself: letters rise, then the bar drops on to the i and the j. Letters jump under the mouse. */
const GrowingLogo = () => (
  <motion.svg
    viewBox={box.join(" ")}
    className="w-44 overflow-visible sm:w-52 lg:w-36 xl:w-52"
    role="img"
    aria-label="Bijoy"
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.3 }}
  >
    {letters.map(({ char, d }, i) => (
      <motion.path
        key={char}
        d={d}
        fill="var(--logo)"
        variants={{ hidden: { y: 90, opacity: 0 }, show: { y: 0, opacity: 1 } }}
        transition={{ ...spring, delay: i * 0.07 }}
        whileHover={{ y: -14, transition: { type: "spring", stiffness: 400, damping: 10 } }}
      />
    ))}
    <motion.rect
      x={bar.x}
      y={bar.y}
      width={bar.width}
      height={bar.height}
      rx={bar.radius}
      fill="var(--gold)"
      variants={{ hidden: { y: -90, opacity: 0, rotate: -30 }, show: { y: 0, opacity: 1, rotate: 0 } }}
      transition={{ type: "spring", stiffness: 160, damping: 11, delay: 0.5 }}
    />
  </motion.svg>
);

export const Footer = () => (
  <footer className="pb-24 pt-16 lg:pb-8 lg:pt-24">
    <div className="wrap">
      <div className="glass rounded-[1.75rem] p-7 sm:p-10">
        <div className="flex flex-col gap-9 lg:flex-row lg:gap-6 xl:gap-9 lg:items-center lg:justify-between">
          <a href="#top" className="self-start" aria-label="Bijoy, back to the top">
            <GrowingLogo />
          </a>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7 gap-y-1 lg:flex-nowrap lg:gap-x-4 xl:gap-x-7">
              {links.map(({ label, id }) => (
                <li key={id}>
                  <a href={`#${id}`} className="group relative inline-block py-2.5 text-lg font-semibold lg:text-base xl:text-lg">
                    {label}
                    {/* The bar of the logo */}
                    <span className="absolute inset-x-0 bottom-1.5 h-[4px] origin-left scale-x-0 rounded-[2px] bg-highlight transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex gap-2.5">
            {profiles.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <Magnetic>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="grid h-12 w-12 place-items-center rounded-xl bg-secondary transition-colors duration-300 hover:bg-highlight hover:text-highlight-foreground"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t text-sm sm:text-base border-border pt-6">
          <p className="whitespace-nowrap text-muted-foreground">
            © {new Date().getFullYear()} {profile.name}
          </p>
          <a href="#top" className="group inline-flex shrink-0 items-center gap-2 py-1.5 font-semibold">
            Back to top
            <ArrowUp className="h-4 w-4 text-brand transition-transform duration-300 group-hover:-translate-y-1" />
          </a>
        </div>
      </div>
    </div>
  </footer>
);
