import { useEffect, useState, type ReactNode } from "react";
import { m, useReducedMotion } from "motion/react";
import { EASE, viewport } from "./revealConfig";

type Direction = "up" | "left" | "right" | "fade" | "zoom";
type RevealTag = "div" | "article" | "figure" | "section";

const offsets: Record<Direction, { x?: number; y?: number; scale?: number }> = {
  up: { y: 28 },
  left: { x: -28 },
  right: { x: 28 },
  fade: {},
  zoom: { scale: 0.96 },
};

/* No mobile, entradas laterais viram entrada vertical para evitar overflow. */
const mobileOffset = { y: 18 };

interface RevealProps {
  children: ReactNode;
  direction?: Direction;
  delay?: number;
  className?: string;
  as?: RevealTag;
}

function useIsCompact() {
  const [compact, setCompact] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = () => setCompact(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return compact;
}

export default function Reveal({
  children,
  direction = "up",
  delay = 0,
  className,
  as = "div",
}: RevealProps) {
  const reduce = useReducedMotion();
  const compact = useIsCompact();
  const Component = as;

  if (reduce) {
    return <Component className={className}>{children}</Component>;
  }

  const MotionTag = m[as] as typeof m.div;
  const initial = compact ? mobileOffset : offsets[direction];

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, ...initial }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={viewport}
      transition={{ duration: 0.65, ease: EASE, delay }}
    >
      {children}
    </MotionTag>
  );
}
