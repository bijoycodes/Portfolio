import { forwardRef, useEffect, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { cv, education, profile } from "@/data";

const ease = [0.16, 1, 0.3, 1] as const;
const short = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, "");

// Two lines, with a | between the items
const contacts = [
  [
    { text: profile.location },
    { text: profile.phone, href: `tel:${profile.phone}` },
    { text: profile.email, href: `mailto:${profile.email}` },
  ],
  [
    { text: short(profile.site), href: profile.site },
    { text: short(profile.github), href: profile.github },
    { text: short(profile.linkedin), href: profile.linkedin },
  ],
];

const link = "underline decoration-transparent underline-offset-4 transition-colors hover:decoration-highlight";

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
  <section className="mt-10 print:mt-5">
    <h2 className="text-[0.95rem] font-medium uppercase leading-snug tracking-[0.04em] text-muted-foreground print:break-after-avoid print:text-[0.92rem]">
      {title}
    </h2>
    <div className="mt-4 print:mt-2">{children}</div>
  </section>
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
          <header className="border-b-2 border-foreground/60 pb-5 print:border-b-[1.5px] print:pb-3">
            <h1 className="text-[clamp(2rem,5.4vw,3.25rem)] font-bold leading-none tracking-[-0.01em] print:text-[2.6rem]">{profile.name}</h1>
            <p className="mt-4 text-lg font-semibold uppercase leading-snug tracking-[0.04em] text-muted-foreground print:mt-3 print:text-[1.05rem]">
              {cv.title}
            </p>
            <div className="mt-2 text-muted-foreground print:mt-1">
              {contacts.map((items) => (
                <ul key={items[0].text} className="sm:flex sm:flex-wrap print:flex">
                  {items.map(({ text, href }) => (
                    <li
                      key={text}
                      className="sm:[&+li]:before:mx-2.5 sm:[&+li]:before:content-['|'] print:[&+li]:before:mx-2 print:[&+li]:before:content-['|']"
                    >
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
              ))}
            </div>
          </header>

          <Part title="Summary">
            <p>{cv.summary}</p>
          </Part>

          <Part title="Experience">
            <div className="space-y-7 print:space-y-3">
              {cv.jobs.map(({ place, roles, points }) => (
                <div key={place} className="print:break-inside-avoid">
                  <h3 className="text-lg font-bold leading-snug print:text-[1.08rem]">{place}</h3>
                  {roles.map(({ title, when }) => (
                    <div
                      key={title}
                      className="mt-1.5 flex flex-col gap-x-6 sm:flex-row sm:items-baseline sm:justify-between print:mt-0.5 print:flex-row print:items-baseline print:justify-between"
                    >
                      <h4 className="font-bold leading-snug">{title}</h4>
                      <p className="shrink-0 text-muted-foreground">{when}</p>
                    </div>
                  ))}
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 print:mt-1 print:space-y-0 print:pl-5">
                    {points.map((point) => (
                      <li key={point} className="pl-0.5">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Part>

          <Part title="Projects">
            <ul className="list-disc space-y-2.5 pl-5 print:space-y-0.5 print:pl-5">
              {cv.projects.map(({ name, text, url }) => (
                <li key={name} className="pl-0.5 print:break-inside-avoid">
                  <a href={url} className={`font-bold ${link}`}>
                    {name}:
                  </a>{" "}
                  {text}
                </li>
              ))}
            </ul>
          </Part>

          <Part title="Technical skills">
            <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2 print:grid-cols-2 print:gap-x-8 print:gap-y-2">
              {cv.skills.map(({ name, items }) => (
                <div key={name}>
                  <dt className="font-bold">{name}:</dt>
                  <dd>{items}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part title="Education">
            <div className="space-y-4 print:space-y-1.5">
              {education.map(({ title, place, when }) => (
                <div key={title}>
                  <h3 className="font-bold leading-snug">{title}</h3>
                  <p>
                    {place} <span className="mx-1">|</span> {when.replace(" to ", " - ")}
                  </p>
                </div>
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
