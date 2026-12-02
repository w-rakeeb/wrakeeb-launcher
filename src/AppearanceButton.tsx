import type { ComponentProps } from "react";
import { motion, useReducedMotion } from "motion/react";

// beUI Button Base's press treatment (MIT), using the launcher's existing button styles.
export function AppearanceButton({ reduceMotion, ...props }: ComponentProps<typeof motion.button> & { reduceMotion?: boolean }) {
  const reduce = useReducedMotion() || reduceMotion;
  return <motion.button
    type="button"
    whileTap={reduce || props.disabled ? undefined : { scale: 0.97 }}
    transition={{ type: "spring", stiffness: 500, damping: 30, mass: 0.6 }}
    {...props}
  />;
}
