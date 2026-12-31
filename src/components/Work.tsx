import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FilterDemo } from "@/components/demos/FilterDemo";
import { FlowDemo } from "@/components/demos/FlowDemo";
import { KeycardDemo } from "@/components/demos/KeycardDemo";
import { McpDemo } from "@/components/demos/McpDemo";
import { SwitcherDemo } from "@/components/demos/SwitcherDemo";
import { WorkLogDemo } from "@/components/demos/WorkLogDemo";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Tilt } from "@/components/motion/Tilt";
import { clientWork, plugins, profile } from "@/data";
import { useMedia } from "@/hooks/use-media";

type Plugin = (typeof plugins)[keyof typeof plugins];

const projects: { plugin: Plugin; demo: ReactNode }[] = [
  { plugin: plugins.keycard, demo: <KeycardDemo /> },
  { plugin: plugins.filter, demo: <FilterDemo /> },
  { plugin: plugins.mcp, demo: <McpDemo /> },
  { plugin: plugins.switcher, demo: <SwitcherDemo /> },
  { plugin: plugins.worklog, demo: <WorkLogDemo /> },
];

type PanelProps = { index: number; plugin: Plugin; demo: ReactNode; progress: MotionValue<number>; piled: boolean };

/** One project. On large screens each new panel slides over the last one, which tips back into the page. */
const Panel = ({ index, plugin, demo, progress, piled }: PanelProps) => {
  const last = projects.length - 1;
  const from = index / last;
  const to = Math.min((index + 1) / last, 1);
  const covered = piled && index < last;
  const scale = useTransform(progress, [from, 1], [1, covered ? 1 - (last - index) * 0.035 : 1]);
  const rotateX = useTransform(progress, [from, to], [0, covered ? -7 : 0]);
  const shade = useTransform(progress, [from, to], [0, covered ? 0.45 : 0]);

  return (
    <div className="pile [perspective:1600px]" style={{ top: `calc(5.75rem + ${index * 12}px)` }}>
      <motion.div style={{ scale, rotateX, transformOrigin: "50% 0%" }}>
        <motion.article
          className="relative grid overflow-hidden rounded-[1.75rem] bg-card lg:h-[min(70vh,34rem)] lg:grid-cols-[1.2fr_1fr]"
          initial={{ rotateX: 24, y: 90 }}
          whileInView={{ rotateX: 0, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ type: "spring", stiffness: 70, damping: 17 }}
        >
          <div className="flex items-center justify-center overflow-hidden bg-stage">
            <div className="w-full max-w-[36rem]">{demo}</div>
          </div>
          <div className="flex flex-col items-start justify-center gap-5 p-6 sm:p-10 lg:p-12">
            <h3 className="display text-[clamp(1.8rem,3.1vw,2.9rem)]">{plugin.name}</h3>
            <p className="text-lg leading-relaxed text-muted-foreground">{plugin.text}</p>
            <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
              {plugin.tech.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={plugin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link mt-2"
              data-cursor="GitHub"
            >
              View code
              <span className="sr-only"> of {plugin.name} on GitHub</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <motion.div
            className="pointer-events-none absolute inset-0 bg-background"
            style={{ opacity: shade }}
            aria-hidden="true"
          />
        </motion.article>
      </motion.div>
    </div>
  );
};

export const Work = () => {
  const list = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const roomy = useMedia("(min-width: 1024px) and (min-height: 680px)");
  const { scrollYProgress } = useScroll({ target: list, offset: ["0 96px", "end end"] });

  return (
    <section id="portfolio" className="py-16 lg:py-24">
      <div className="wrap">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <FlipHeading lines={["Plugins on", "my GitHub"]} className="text-[clamp(2.4rem,7vw,5.75rem)]" />
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="text-link pb-2">
            All repositories
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div ref={list} className="mt-12 space-y-6 lg:mt-16">
          {projects.map(({ plugin, demo }, i) => (
            <Panel
              key={plugin.name}
              index={i}
              plugin={plugin}
              demo={demo}
              progress={scrollYProgress}
              piled={roomy && !still}
            />
          ))}
        </div>

        <FlipHeading lines={["Client work"]} className="mt-20 text-[clamp(2.2rem,6vw,4.75rem)] lg:mt-28" />
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {clientWork.map(({ name, url, text, flow }, i) => (
            <motion.div
              key={name}
              initial={{ rotateY: i ? -26 : 26, opacity: 0, transformPerspective: 1300 }}
              whileInView={{ rotateY: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ type: "spring", stiffness: 60, damping: 15 }}
              style={{ transformOrigin: i ? "0% 50%" : "100% 50%" }}
            >
              <Tilt max={5} className="h-full">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="Visit"
                  className="group flex h-full flex-col gap-5 rounded-[1.75rem] bg-card p-6 transition-colors duration-500 hover:bg-stage sm:p-10"
                >
                  <span className="flex items-start justify-between gap-4">
                    <span className="display text-[clamp(1.7rem,3vw,2.6rem)]">{name}</span>
                    <ArrowUpRight className="h-8 w-8 shrink-0 text-brand transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </span>
                  <span className="flex-1 leading-relaxed text-muted-foreground">{text}</span>
                  <FlowDemo steps={flow} />
                </a>
              </Tilt>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
