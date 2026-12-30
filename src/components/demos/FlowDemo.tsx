import { Fragment } from "react";
import { motion } from "framer-motion";

/** Data moving through the steps of a client project */
export const FlowDemo = ({ steps }: { steps: string[] }) => (
  <ol className="flex flex-col items-start gap-0 sm:flex-row sm:items-center">
    {steps.map((step, i) => (
      <Fragment key={step}>
        {i > 0 && (
          <li
            aria-hidden="true"
            className="relative ml-6 h-8 w-0.5 shrink-0 bg-input sm:ml-0 sm:h-0.5 sm:w-auto sm:flex-1"
          >
            {/* Vertical on phones, horizontal from sm */}
            <motion.span
              className="absolute -left-[5px] h-3 w-3 rounded-sm bg-highlight sm:hidden"
              animate={{ top: ["-10%", "80%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 1.3, delay: i * 1.1, ease: "easeInOut" }}
            />
            <motion.span
              className="absolute -top-[5px] hidden h-3 w-3 rounded-sm bg-highlight sm:block"
              animate={{ left: ["-4%", "92%"], rotate: [0, 180], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 1.3, delay: i * 1.1, ease: "easeInOut" }}
            />
          </li>
        )}
        <motion.li
          className="rounded-xl bg-secondary px-4 py-3 text-sm font-semibold"
          initial={{ scale: 0.6, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: i * 0.15 }}
        >
          {step}
        </motion.li>
      </Fragment>
    ))}
  </ol>
);
