import { forwardRef, useEffect, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { cv, education, profile } from "@/data";

const ease = [0.16, 1, 0.3, 1] as const;
const short = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, "");

const contacts = [
  { text: profile.location },
  { text: profile.phone, href: `tel:${profile.phone}` },
  { text: profile.email, href: `mailto:${profile.email}` },
  { text: short(profile.site), href: profile.site },
  { text: short(profile.github), href: profile.github },
  { text: short(profile.linkedin), href: profile.linkedin },
];

const link = "underline decoration-border underline-offset-4 transition-colors hover:decoration-highlight";

/** Title and address of this page for the browser tab and search engines. The rest of the head is in index.html. */
const usePageHead = () =>
  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const before = { title: document.title, href: canonical?.href };
    document.title = `${profile.name} | CV`;
    if (canonical) canonical.href = `${profile.site}/cv`;
    return () => {
      document.title = before.title;
      if (canonical && before.href) canonical.href = before.href;
    };
  }, []);

/** Passes everything on to the link, because `Button asChild` styles it that way */
const DownloadLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<"a">>(({ children, ...props }, ref) => (
  <a ref={ref} {...props} href={profile.cvFile} download aria-label="Download CV as PDF">
    <Download />
    {children}
  </a>
));
DownloadLink.displayName = "DownloadLink";

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-x-10 gap-y-4 border-t border-border py-8 md:grid-cols-[9rem_1fr] print:grid-cols-[7.5rem_1fr] print:gap-x-6 print:py-3">
    <h2 className="text-lg font-bold leading-snug print:break-after-avoid print:text-base">{title}</h2>
    <div className="min-w-0">{children}</div>
  </section>
);

/** Name on the left, date on the right. On phones the date goes below. */
const Line = ({ title, place, when }: { title: string; place: string; when: string }) => (
  <div className="flex flex-col gap-x-6 sm:flex-row sm:items-baseline sm:justify-between print:flex-row print:items-baseline print:justify-between">
    <div>
      <h3 className="font-bold leading-snug">{title}</h3>
      <p className="text-muted-foreground">{place}</p>
    </div>
    <p className="shrink-0 whitespace-nowrap text-muted-foreground">{when}</p>
  </div>
);

const Cv = () => {
  usePageHead();

  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 print:hidden">
        <div className="wrap pt-3 short:pt-1.5">
          <div className="glass glass-bar pointer-events-auto flex h-16 items-center justify-between gap-4 rounded-[1.25rem] pl-5 pr-2.5 short:h-[3.25rem]">
            <Link to="/" aria-label="Bijoy, to the home page">
              <Wordmark className="h-7 w-auto" />
            </Link>
            <div className="flex items-center gap-2">
              <Button variant="ghost" className="hidden h-11 rounded-xl px-4 text-base font-semibold sm:inline-flex" asChild>
                <Link to="/">
                  <ArrowLeft />
                  Portfolio
                </Link>
              </Button>
              <Button variant="primary" className="h-11 rounded-xl px-0 text-base max-sm:w-11 sm:px-5" asChild>
                <DownloadLink>
                  <span className="max-sm:hidden">Download CV</span>
                </DownloadLink>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[62rem] px-5 pb-28 pt-28 sm:px-8 lg:pb-20 lg:pt-32 print:max-w-none print:p-0">
        <motion.article
          className="cv glass glass-strong rounded-3xl p-6 leading-relaxed sm:p-10 lg:p-14 print:rounded-none print:p-0 print:leading-[1.45]"
          initial={{ y: 36, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease }}
        >
          <header className="pb-8 print:pb-4">
            <h1 className="display text-[clamp(1.75rem,5vw,3.1rem)] print:text-[2.1rem]">{profile.name}</h1>
            {/* The bar of the logo */}
            <motion.span
              className="mt-4 block h-[6px] w-16 origin-left rounded-[3px] bg-highlight [print-color-adjust:exact] print:mt-2.5 print:h-1 print:w-12"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.35, ease }}
            />
            <p className="mt-4 text-xl font-semibold print:mt-2.5 print:text-lg">{cv.title}</p>
            <ul className="mt-4 grid gap-x-8 gap-y-1.5 text-muted-foreground sm:grid-cols-2 lg:grid-cols-3 print:mt-2 print:grid-cols-3 print:gap-x-4 print:gap-y-0.5">
              {contacts.map(({ text, href }) => (
                <li key={text}>
                  {href ? (
                    <a href={href} className={link}>
                      {text}
                    </a>
                  ) : (
                    text
                  )}
                </li>
              ))}
            </ul>
          </header>

          <Part title="Summary">
            <p>{cv.summary}</p>
          </Part>

          <Part title="Experience">
            <div className="space-y-8 print:space-y-3">
              {cv.jobs.map(({ points, ...job }) => (
                <div key={job.title} className="print:break-inside-avoid">
                  <Line {...job} />
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-muted-foreground print:mt-1.5 print:space-y-0.5 print:pl-4">
                    {points.map((point) => (
                      <li key={point} className="pl-1">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Part>

          <Part title="Projects">
            <ul className="space-y-5 print:space-y-1.5">
              {cv.projects.map(({ name, text, tech, url }) => (
                <li key={name} className="print:break-inside-avoid">
                  <h3 className="inline font-bold">
                    <a href={url} className={link}>
                      {name}
                    </a>
                  </h3>{" "}
                  <span className="text-muted-foreground">({tech.join(", ")})</span>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-muted-foreground print:mt-2">
              All of these are open on GitHub:{" "}
              <a href={profile.github} className={link}>
                {short(profile.github)}
              </a>
            </p>
          </Part>

          <Part title="Skills">
            <dl className="space-y-3 print:space-y-0.5">
              {cv.skills.map(({ name, items }) => (
                <div key={name} className="grid gap-x-6 sm:grid-cols-[11rem_1fr] print:grid-cols-[10.25rem_1fr]">
                  <dt className="font-bold">{name}</dt>
                  <dd>{items}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part title="Education">
            <div className="space-y-5 print:space-y-2">
              {education.map((item) => (
                <Line key={item.title} {...item} />
              ))}
            </div>
          </Part>
        </motion.article>

        <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
          <Button variant="primary" size="lg" asChild>
            <DownloadLink>Download CV</DownloadLink>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/">Back to the portfolio</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Cv;
