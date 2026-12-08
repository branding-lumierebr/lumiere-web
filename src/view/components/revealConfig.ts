import type { Variants } from "motion/react";

/**
 * Easing de entrada (easeOutCubic): arranque mais brando que o antigo
 * easeOutQuint, que percorria metade da distância nos primeiros instantes
 * e causava a sensação de entrada abrupta.
 */
export const EASE: [number, number, number, number] = [0.33, 1, 0.68, 1];

/** Duração padrão das animações de entrada (segundos). */
export const DURATION = 0.9;

/** Intervalo entre itens de um grupo escalonado (segundos). */
export const STAGGER = 0.14;

export const viewport = {
  once: true,
  amount: 0.2,
  margin: "0px 0px -10% 0px",
} as const;

export const staggerGroup: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER,
    },
  },
};

export const staggerItem: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
    transition: { duration: 0.3, ease: "easeIn" },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION, ease: EASE },
  },
};
