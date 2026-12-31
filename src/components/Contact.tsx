import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import emailjs from "@emailjs/browser";
import { ArrowUpRight, Check, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { useToast } from "@/hooks/use-toast";
import { profile } from "@/data";

const EMAILJS_SERVICE_ID = "service_f7w9mgd";
const EMAILJS_TEMPLATE_ID = "template_j5b979y";
const EMAILJS_PUBLIC_KEY = "e-yY2fp51MTiCoj3l";

const channels = [
  { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { icon: MessageCircle, label: "WhatsApp", value: "Send a message", href: profile.whatsapp, external: true },
  { icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone}` },
];

const dhakaTime = () =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: profile.timeZone }).format(
    new Date(),
  );

const useDhakaTime = () => {
  const [time, setTime] = useState(dhakaTime);
  useEffect(() => {
    const timer = window.setInterval(() => setTime(dhakaTime()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return time;
};

const field = "border-input bg-background text-base focus-visible:ring-highlight md:text-base";

const ContactForm = () => {
  const { toast } = useToast();
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, EMAILJS_PUBLIC_KEY);
      form.reset();
      setStatus("sent");
    } catch (error) {
      console.error("EmailJS error:", error);
      setStatus("idle");
      toast({
        title: "Your message was not sent",
        description: `Check your connection and send it again, or write to ${profile.email}.`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="relative glass glass-strong overflow-hidden rounded-3xl p-6 text-foreground sm:p-9">
      <form onSubmit={onSubmit}>
        {/* Disabled only after sending: disabled fields are left out of the email */}
        <fieldset disabled={status === "sent"} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block font-medium">
                Name
              </label>
              <Input id="name" name="name" autoComplete="name" required className={field} />
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block font-medium">
                Email
              </label>
              <Input id="email" name="email" type="email" autoComplete="email" required className={field} />
            </div>
          </div>
          <div>
            <label htmlFor="subject" className="mb-2 block font-medium">
              Subject
            </label>
            <Input id="subject" name="subject" required className={field} />
          </div>
          <div>
            <label htmlFor="message" className="mb-2 block font-medium">
              What do you need built?
            </label>
            <Textarea id="message" name="message" rows={6} required className={`${field} resize-none`} />
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={status !== "idle"}>
            {status === "sending" ? (
              <>
                <Loader2 className="animate-spin" />
                Sending
              </>
            ) : (
              "Send message"
            )}
          </Button>
        </fieldset>
      </form>

      <AnimatePresence>
        {status === "sent" && (
          <motion.div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-card p-8 text-center"
            initial={{ clipPath: "circle(0% at 50% 92%)" }}
            animate={{ clipPath: "circle(150% at 50% 92%)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.span
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-highlight text-highlight-foreground"
              initial={{ scale: 0, rotate: -120 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.2 }}
            >
              <Check className="h-8 w-8" strokeWidth={3} />
            </motion.span>
            <p className="display-sm text-2xl">Message sent</p>
            <p className="max-w-xs text-muted-foreground">I'll reply by email, usually within 24 hours.</p>
            <Button variant="outline" onClick={() => setStatus("idle")}>
              Write another
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const Contact = () => {
  const time = useDhakaTime();
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 15%"] });
  // The section grows from a rounded card to the full width of the screen
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    still ? ["inset(0% 0% round 0px)", "inset(0% 0% round 0px)"] : ["inset(0% 3.5% round 40px)", "inset(0% 0% round 0px)"],
  );
  const rotateX = useTransform(scrollYProgress, [0.2, 1], still ? [0, 0] : [26, 0]);

  return (
    <section id="contact" ref={ref}>
      <motion.div className="bg-primary py-20 text-primary-foreground lg:py-32" style={{ clipPath }}>
        <div className="wrap grid grid-cols-1 gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div>
            <FlipHeading lines={["Tell me what", "you need built"]} className="text-[clamp(2.2rem,5.4vw,4.9rem)]" />
            <p className="mt-6 max-w-md text-lg leading-relaxed">
              I'm available for new projects. It's {time} here in Dhaka, and I usually reply within 24 hours.
            </p>

            <ul className="mt-10 max-w-md divide-y">
              {channels.map(({ icon: Icon, label, value, href, external }) => (
                <li key={label} className="border-primary-foreground/25">
                  <a
                    href={href}
                    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                    className="group flex items-center gap-4 py-4"
                  >
                    <Icon className="h-6 w-6 shrink-0 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
                    <span className="min-w-0 flex-1 transition-transform duration-500 group-hover:translate-x-2">
                      <span className="block text-sm">{label}</span>
                      <span className="block truncate text-lg font-semibold">{value}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <motion.div style={{ rotateX, transformPerspective: 1400, transformOrigin: "50% 100%" }}>
            <ContactForm />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};
