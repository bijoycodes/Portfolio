import { motion } from "framer-motion";
import { BookOpen, GraduationCap, type LucideIcon } from "lucide-react";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Tilt } from "@/components/motion/Tilt";
import { PlanetSpot } from "@/components/PlanetSpot";
import { education, learning } from "@/data";

type CardProps = { icon: LucideIcon; when: string; title: string; place: string; index: number };

const Card = ({ icon: Icon, when, title, place, index }: CardProps) => (
  <motion.li
    initial={{ rotateY: index % 2 ? -30 : 30, opacity: 0, transformPerspective: 1200 }}
    whileInView={{ rotateY: 0, opacity: 1 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ type: "spring", stiffness: 70, damping: 16, delay: index * 0.1 }}
  >
    <Tilt max={6} className="h-full">
      <div className="glass flex h-full flex-col items-start gap-10 rounded-[1.75rem] p-6 sm:p-9">
        <div className="flex w-full items-center justify-between gap-4">
          <Icon className="h-10 w-10 text-brand" strokeWidth={1.6} />
          <p className="text-lg font-semibold text-muted-foreground">{when}</p>
        </div>
        <div className="mt-auto">
          <h3 className="display-sm text-2xl lg:text-[1.75rem]">{title}</h3>
          <p className="mt-2 text-lg text-muted-foreground">{place}</p>
        </div>
      </div>
    </Tilt>
  </motion.li>
);

export const Education = () => (
  <section id="education" className="overflow-x-clip pb-24 pt-20 lg:pb-36 lg:pt-28">
    <div className="wrap">
      <FlipHeading lines={["Education"]} className="text-[clamp(2.3rem,6.2vw,5rem)]" />
      <div className="relative mt-10 lg:mt-14">
        {/* Shines through the corner of the glass */}
        <PlanetSpot tone="main" className="absolute -right-20 -top-36 hidden w-40 xl:block" />
        <ul className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {education.map((item, i) => (
            <Card key={item.title} icon={GraduationCap} index={i} {...item} />
          ))}
          <Card icon={BookOpen} index={education.length} {...learning} />
        </ul>
      </div>
    </div>
  </section>
);
