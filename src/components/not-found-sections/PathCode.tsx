"use client";

import type { FC } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, springs } from "@/src/lib/motion-tokens";
import scss from "./PathCode.module.scss";

// "404" with the zero as an empty node of the community path: a solid line
// leads up to it, the road beyond is only dashed. The page's one moment:
// the line draws in, the node lands, the dashes appear.
const PathCode: FC = () => {
  const reduce = useReducedMotion();

  return (
    <div className={scss.PathCode} aria-hidden="true">
      <motion.span
        className={scss.built}
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: motionTokens.duration.slow, ease: motionTokens.easing.smooth }}
      />
      <motion.span
        className={scss.unbuilt}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          delay: motionTokens.duration.slow + motionTokens.duration.fast,
          duration: motionTokens.duration.normal,
        }}
      />
      <span className={scss.digit}>4</span>
      <motion.span
        className={scss.node}
        initial={reduce ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...springs.bouncy, delay: motionTokens.duration.slow }}
      />
      <span className={scss.digit}>4</span>
    </div>
  );
};

export default PathCode;
