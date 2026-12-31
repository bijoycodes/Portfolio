import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/button";
import { morePlugins, nav, plugins, profile } from "@/data";
import { useDhakaTime } from "@/hooks/use-dhaka-time";
import { bar, box, letters } from "@/lib/wordmark";

const profiles = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "WordPress.org", href: profile.wordpress },
  { label: "Facebook", href: profile.facebook },
];

const spring = { type: "spring", stiffness: 120, damping: 14 } as const;
const link = "inline-block py-1.5 text-muted-foreground transition-colors hover:text-foreground";
const external = { target: "_blank", rel: "noopener noreferrer" };

/** The logo builds itself: letters rise, then the bar drops on to the i and the j */
const GrowingLogo = () => (
  <motion.svg
    viewBox={box.join(" ")}
    className="w-full max-w-[15rem] overflow-visible"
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

const CopyEmail = () => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard
          .writeText(profile.email)
          .then(() => setCopied(true))
          // Without clipboard access the email link next to it still works
          .catch(() => undefined)
      }
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      aria-label={copied ? "Email address copied" : "Copy email address"}
    >
      {copied ? <Check className="h-4 w-4 text-brand" /> : <Copy className="h-4 w-4" />}
    </button>
  );
};

const Column = ({ title, className, children }: { title: string; className?: string; children: ReactNode }) => (
  <div className={className}>
    <h2 className="display-sm mb-3 text-lg">{title}</h2>
    <ul>{children}</ul>
  </div>
);

export const Footer = () => {
  const time = useDhakaTime();

  return (
    <footer className="pb-24 pt-16 lg:pb-10 lg:pt-24">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.7fr_0.7fr_1.25fr_1.25fr] lg:gap-x-12">
          <div className="col-span-2 lg:col-span-1">
            <GrowingLogo />
            <p className="mt-7 max-w-[22rem] leading-relaxed text-muted-foreground">
              WordPress plugins, web apps, mobile apps and API integrations, built in Dhaka for clients around the world.
            </p>
            <div className="mt-6">
              <Magnetic>
                <Button variant="primary" asChild>
                  <a href="#contact">Start a project</a>
                </Button>
              </Magnetic>
            </div>
          </div>

          <Column title="Pages">
            {nav.map(({ label, id }) => (
              <li key={id}>
                <a href={`#${id}`} className={link}>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href={profile.cv} {...external} className={link}>
                CV
              </a>
            </li>
          </Column>

          <Column title="Plugins">
            {[...Object.values(plugins), ...morePlugins].map(({ name, url }) => (
              <li key={name}>
                <a href={url} {...external} className={link}>
                  {name}
                </a>
              </li>
            ))}
          </Column>

          <Column title="Contact" className="col-span-2 sm:col-span-1">
            <li className="flex items-center gap-1">
              <a href={`mailto:${profile.email}`} className={link}>
                {profile.email}
              </a>
              <CopyEmail />
            </li>
            <li>
              <a href={`tel:${profile.phone}`} className={link}>
                {profile.phone}
              </a>
            </li>
            <li>
              <a href={profile.whatsapp} {...external} className={link}>
                WhatsApp
              </a>
            </li>
            <li className="py-1.5 text-muted-foreground">{profile.location}</li>
            <li className="py-1.5 text-muted-foreground">{time} local time</li>
          </Column>
        </div>

        <div className="mt-14 flex flex-col gap-x-10 gap-y-5 border-t border-border pt-7 lg:flex-row lg:items-center">
          <p className="text-muted-foreground lg:mr-auto">
            © {new Date().getFullYear()} {profile.name}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {profiles.map(({ label, href }) => (
              <li key={label}>
                <a href={href} {...external} className="group inline-flex items-center gap-1 py-1.5 font-semibold">
                  {label}
                  <ArrowUpRight className="h-4 w-4 text-brand transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
          <a href="#top" className="group inline-flex items-center gap-2 self-start py-1.5 font-semibold lg:self-auto">
            Back to top
            <ArrowUp className="h-4 w-4 text-brand transition-transform duration-300 group-hover:-translate-y-1" />
          </a>
        </div>
      </div>
    </footer>
  );
};
