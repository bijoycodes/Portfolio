import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FilterDemo } from "@/components/demos/FilterDemo";
import { FlowDemo } from "@/components/demos/FlowDemo";
import { KeycardDemo } from "@/components/demos/KeycardDemo";
import { McpDemo } from "@/components/demos/McpDemo";
import { SwitcherDemo } from "@/components/demos/SwitcherDemo";
import { WorkLogDemo } from "@/components/demos/WorkLogDemo";
import { Tilt } from "@/components/motion/Tilt";
import { WideHeading } from "@/components/motion/WideHeading";
import { clientWork, plugins, profile } from "@/data";

type Plugin = (typeof plugins)[keyof typeof plugins];

const Tech = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
    {items.map((item) => (
      <li key={item} className="chip">
        {item}
      </li>
    ))}
  </ul>
);

const RepoLink = ({ plugin }: { plugin: Plugin }) => (
  <a href={plugin.url} target="_blank" rel="noopener noreferrer" className="text-link">
    View code
    <span className="sr-only"> of {plugin.name} on GitHub</span>
    <ArrowUpRight className="h-4 w-4" />
  </a>
);

const PluginCard = ({ plugin, demo, className }: { plugin: Plugin; demo: ReactNode; className: string }) => (
  <motion.article
    className={className}
    initial={{ rotateX: -28, y: 70, opacity: 0, transformPerspective: 1200 }}
    whileInView={{ rotateX: 0, y: 0, opacity: 1 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ type: "spring", stiffness: 70, damping: 16 }}
    style={{ transformOrigin: "50% 100%" }}
  >
    <Tilt max={5} className="h-full">
      <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-card">
        <div className="bg-[hsl(226_60%_13.5%)]">{demo}</div>
        <div className="flex flex-1 flex-col gap-4 p-6 sm:p-7">
          <h3 className="display-sm text-2xl">{plugin.name}</h3>
          <p className="flex-1 leading-relaxed text-muted-foreground">{plugin.text}</p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Tech items={plugin.tech} />
            <RepoLink plugin={plugin} />
          </div>
        </div>
      </div>
    </Tilt>
  </motion.article>
);

export const PortfolioSection = () => (
  <section id="portfolio" className="py-20 lg:py-28">
    <div className="wrap">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <WideHeading lines={["Plugins on", "my GitHub"]} className="text-[clamp(2.4rem,6vw,4.75rem)]" />
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="text-link pb-2">
          All repositories
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      {/* Featured plugin */}
      <article className="mt-10 grid items-center overflow-hidden rounded-3xl bg-card lg:mt-14 lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col items-start gap-5 p-6 sm:p-10">
          <h3 className="display-sm text-3xl sm:text-4xl">{plugins.keycard.name}</h3>
          <p className="max-w-[32rem] text-lg leading-relaxed text-muted-foreground">{plugins.keycard.text}</p>
          <Tech items={plugins.keycard.tech} />
          <RepoLink plugin={plugins.keycard} />
        </div>
        <div className="order-first h-full bg-[hsl(226_60%_13.5%)] lg:order-none">
          <KeycardDemo />
        </div>
      </article>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
        <PluginCard plugin={plugins.filter} demo={<FilterDemo />} className="lg:col-span-7" />
        <PluginCard plugin={plugins.mcp} demo={<McpDemo />} className="lg:col-span-5" />
        <PluginCard plugin={plugins.switcher} demo={<SwitcherDemo />} className="lg:col-span-5" />
        <PluginCard plugin={plugins.worklog} demo={<WorkLogDemo />} className="lg:col-span-7" />
      </div>

      <WideHeading lines={["Client work"]} className="mt-24 text-[clamp(2.2rem,5vw,3.75rem)] lg:mt-32" />
      <div className="mt-8 divide-y divide-border lg:mt-10">
        {clientWork.map(({ name, url, text, flow }) => (
          <article key={name} className="grid gap-7 py-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <h3 className="display-sm text-2xl sm:text-3xl">{name}</h3>
              <p className="mt-3 max-w-[36rem] leading-relaxed text-muted-foreground">{text}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-link mt-5">
                Visit site
                <span className="sr-only"> of {name}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
            <FlowDemo steps={flow} />
          </article>
        ))}
      </div>
    </div>
  </section>
);
