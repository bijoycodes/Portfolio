import { ArrowUp } from "lucide-react";
import { LogoReveal } from "@/components/Logo";
import { profile } from "@/data";

const links = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "WordPress.org", href: profile.wordpress },
  { label: "Facebook", href: profile.facebook },
];

export const Footer = () => (
  <footer className="py-16">
    <div className="wrap flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
      <div className="flex items-end gap-5">
        <LogoReveal className="h-20 w-20 shrink-0 md:h-28 md:w-28" />
        <div>
          <p className="display-sm text-2xl md:text-3xl">{profile.name}</p>
          <p className="mt-1 text-muted-foreground">© {new Date().getFullYear()}. Designed and built in Dhaka.</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {links.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            {label}
          </a>
        ))}
        <a href="#top" className="group inline-flex items-center gap-2 font-semibold">
          Back to top
          <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" />
        </a>
      </div>
    </div>
  </footer>
);
