import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock3, Download, GraduationCap, KeyRound, MessagesSquare, Moon, ShoppingBag, Users, type LucideIcon } from "lucide-react";
import { CourseDemo } from "@/components/demos/CourseDemo";
import { DarkDemo } from "@/components/demos/DarkDemo";
import { FilterDemo } from "@/components/demos/FilterDemo";
import { KeycardDemo } from "@/components/demos/KeycardDemo";
import { McpDemo } from "@/components/demos/McpDemo";
import { SwitcherDemo } from "@/components/demos/SwitcherDemo";
import { WorkLogDemo } from "@/components/demos/WorkLogDemo";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { PlanetSpot } from "@/components/PlanetSpot";
import { Stage } from "@/components/Stage";
import type { PlanetKind } from "@/components/three/planets";
import { Button } from "@/components/ui/button";
import { morePlugins, plugins, profile, type Plugin } from "@/data";

const projects: { plugin: Plugin; demo: ReactNode; icon: LucideIcon }[] = [
  { plugin: plugins.keycard, demo: <KeycardDemo />, icon: KeyRound },
  { plugin: plugins.filter, demo: <FilterDemo />, icon: ShoppingBag },
  { plugin: plugins.mcp, demo: <McpDemo />, icon: MessagesSquare },
  { plugin: plugins.switcher, demo: <SwitcherDemo />, icon: Users },
  { plugin: plugins.worklog, demo: <WorkLogDemo />, icon: Clock3 },
];

// The planet behind each project
const worlds: PlanetKind[] = ["lava", "ice", "ocean", "crystal", "desert"];

const smallDemos = [
  { demo: <CourseDemo />, icon: GraduationCap },
  { demo: <DarkDemo />, icon: Moon },
];

const Tech = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
    {items.map((item) => (
      <li key={item} className="chip">
        {item}
      </li>
    ))}
  </ul>
);

const CodeLink = ({ plugin }: { plugin: Plugin }) => (
  <a href={plugin.url} target="_blank" rel="noopener noreferrer" className="text-link">
    View code
    <span className="sr-only"> of {plugin.name} on GitHub</span>
    <ArrowUpRight className="h-4 w-4" />
  </a>
);

/** One plugin: a small working demo next to what it does. The sides swap on every second one. */
const Project = ({ plugin, demo, icon, flip }: { plugin: Plugin; demo: ReactNode; icon: LucideIcon; flip: boolean }) => (
  <motion.article
    className="glass grid grid-cols-1 overflow-hidden rounded-[1.75rem] lg:grid-cols-2"
    initial={{ rotateX: 14, scale: 0.94, opacity: 0, transformPerspective: 1500 }}
    whileInView={{ rotateX: 0, scale: 1, opacity: 1 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ type: "spring", stiffness: 70, damping: 18 }}
  >
    <div className={flip ? "lg:order-2" : ""}>
      <Stage tone={flip ? "main" : "gold"} icon={icon} turn={flip ? 20 : -20} slab={plugin !== plugins.keycard}>
        {demo}
      </Stage>
    </div>
    <div className="flex flex-col items-start justify-center gap-5 p-6 sm:p-10 xl:p-12">
      <h3 className="display text-[clamp(1.7rem,2.7vw,2.5rem)]">{plugin.name}</h3>
      <p className="text-lg leading-relaxed text-muted-foreground">{plugin.text}</p>
      <ul className="space-y-2.5">
        {plugin.points.map((point) => (
          <li key={point} className="flex gap-3.5 leading-relaxed">
            <span className="mt-[0.6em] h-[5px] w-4 shrink-0 rounded-[2px] bg-highlight" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
      <Tech items={plugin.tech} />
      <div className="mt-1 flex flex-wrap items-center gap-x-7 gap-y-4">
        {plugin.download && (
          <Button variant="primary" asChild>
            <a href={plugin.download} target="_blank" rel="noopener noreferrer">
              <Download />
              Download
            </a>
          </Button>
        )}
        <CodeLink plugin={plugin} />
      </div>
    </div>
  </motion.article>
);

export const Work = () => (
  <section id="portfolio" className="py-16 lg:py-24">
    <div className="wrap">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <FlipHeading lines={["My work"]} className="text-[clamp(2.6rem,7vw,5.5rem)]" />
          <p className="mt-6 max-w-[36rem] text-lg leading-relaxed text-muted-foreground">
            WordPress plugins I built, with the code open on GitHub. Each demo shows the main idea of the plugin. Click
            and try them.
          </p>
        </div>
        <PlanetSpot kind="marble" ring="belt" drift={[50, 8]} className="hidden w-36 justify-self-center lg:block" />
      </div>

      <div className="mt-12 space-y-8 lg:mt-16 lg:space-y-12">
        {projects.map(({ plugin, demo, icon }, i) => (
          <div key={plugin.name} className="relative">
            {/* A planet behind the demo side, seen through the glass */}
            {i % 2 === 0 ? (
              <PlanetSpot kind={worlds[i]} moon={worlds[i] !== "lava"} drift={[14, 26]} className="absolute -left-28 bottom-10 hidden w-52 xl:block" />
            ) : (
              <PlanetSpot kind={worlds[i]} drift={[14, 26]} className="absolute -right-28 -top-4 hidden w-48 xl:block" />
            )}
            <Project plugin={plugin} demo={demo} icon={icon} flip={i % 2 === 1} />
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-2 lg:gap-12">
        {morePlugins.map((plugin, i) => (
          <article key={plugin.name} className="glass flex flex-col overflow-hidden rounded-[1.75rem]">
            <Stage tone={i ? "main" : "gold"} icon={smallDemos[i].icon} turn={i ? 18 : -18} className="h-auto">
              {smallDemos[i].demo}
            </Stage>
            <div className="flex flex-1 flex-col items-start gap-4 p-6 sm:p-10">
              <h3 className="display-sm text-2xl">{plugin.name}</h3>
              <p className="flex-1 leading-relaxed text-muted-foreground">{plugin.text}</p>
              <Tech items={plugin.tech} />
              <CodeLink plugin={plugin} />
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14">
        <Button variant="outline" size="lg" asChild>
          <a href={`${profile.github}?tab=repositories`} target="_blank" rel="noopener noreferrer">
            All repositories on GitHub
            <ArrowUpRight />
          </a>
        </Button>
      </div>
    </div>
  </section>
);
