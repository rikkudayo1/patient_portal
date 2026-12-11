"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.42, ease: "easeOut" } },
};

export function MotionGroup({
  children,
  className,
  ariaLabel,
  ariaLive,
  stagger = 0.075,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  ariaLive?: "off" | "polite" | "assertive";
  stagger?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      aria-label={ariaLabel}
      aria-live={ariaLive}
      initial={prefersReducedMotion ? false : "hidden"}
      whileInView={prefersReducedMotion ? undefined : "visible"}
      viewport={{ once: true, amount: 0.12 }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger } } }}
    >
      {children}
    </motion.div>
  );
}

export function MotionItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={itemVariants}
      whileHover={{ y: -3, scale: 1.01, transition: { type: "spring", stiffness: 360, damping: 28 } }}
      whileTap={{ scale: 0.99, transition: { type: "spring", stiffness: 500, damping: 32 } }}
    >
      {children}
    </motion.div>
  );
}
