import { lazy, Suspense } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { asset } from "@core/utils/asset";
import {
  EASE,
  staggerGroup,
  staggerItem,
  viewport,
} from "@view/components/revealConfig";
import Button from "@view/components/Button";
import Container from "@view/components/Container";
import ErrorBoundary from "@view/components/ErrorBoundary";
import { useContactModal } from "@view/components/contact/contactStore";

// three.js fica num chunk próprio, buscado depois do bundle principal.
const LanternScene = lazy(() => import("@view/components/LanternScene"));

const artClass =
  "aspect-[3/4] w-full max-w-[528px] justify-self-center max-lg:max-w-[384px] max-md:order-first max-md:max-w-[360px] max-xs:max-w-[300px]";

export default function Section_01() {
  const reduce = useReducedMotion();
  const showContact = useContactModal((state) => state.show);
  // Ilustração estática, caso o chunk do three.js falhe ao carregar.
  const fallback = (
    <img
      className="size-full object-contain"
      src={asset("assets/images/lamp.svg")}
      alt="Ilustração de uma lanterna"
      decoding="async"
    />
  );

  return (
    <section
      id="inicio"
      className="relative flex min-h-[calc(100svh_-_var(--header-h))] items-center rounded-b-section bg-cream pt-10 pb-[72px] max-lg:pt-12 max-lg:pb-16 max-md:pt-6 max-md:pb-10"
    >
      <Container className="grid grid-cols-2 items-center gap-12 max-lg:grid-cols-1 max-md:gap-6">
        <m.div
          variants={reduce ? undefined : staggerGroup}
          initial={reduce ? undefined : "hidden"}
          whileInView={reduce ? undefined : "visible"}
          viewport={viewport}
        >
          <m.p
            variants={reduce ? undefined : staggerItem}
            className="mb-[26px] flex flex-wrap gap-x-8 gap-y-3 font-sans text-[22px] font-extralight tracking-[0.2em] max-md:mb-4 max-md:gap-x-[18px] max-md:gap-y-2 max-md:text-sm max-md:tracking-[0.14em]"
          >
            <span>Estratégia</span>
            <span>-</span>
            <span>Identidade</span>
            <span>-</span>
            <span>Propósito</span>
          </m.p>
          <m.h1
            variants={reduce ? undefined : staggerItem}
            className="mb-9 max-w-[640px] text-[clamp(40px,4.25vw,68px)] font-bold leading-[1.2] max-md:mb-4 max-md:text-[clamp(32px,8.5vw,48px)] max-xs:text-[clamp(30px,9vw,40px)]"
          >
            Sua ideia merece se tornar{" "}
            <span className="text-bronze">uma marca.</span>
          </m.h1>
          <m.p
            variants={reduce ? undefined : staggerItem}
            className="mb-10 max-w-[664px] text-xl leading-[1.45] max-md:mb-6 max-md:text-[17px]"
          >
            Toda grande marca começa com uma ideia. Nosso trabalho é descobrir o
            que a torna única e transformar essa essência em uma identidade que
            conecta, comunica e permanece
          </m.p>
          <m.div
            variants={reduce ? undefined : staggerItem}
            className="flex flex-wrap gap-6 max-md:flex-col max-md:items-stretch max-md:gap-3"
          >
            <Button
              variant="solid"
              className="max-md:w-full"
              onClick={showContact}
            >
              Vamos Conversar <ArrowRight size={22} />
            </Button>
            <Button
              href="#projetos"
              variant="outline"
              className="max-md:w-full"
            >
              Conheça os projetos
            </Button>
          </m.div>
        </m.div>

        <m.div
          className={artClass}
          initial={reduce ? undefined : { opacity: 0, scale: 0.97 }}
          whileInView={reduce ? undefined : { opacity: 1, scale: 1 }}
          viewport={viewport}
          transition={{ duration: 1, ease: EASE, delay: 0.25 }}
        >
          <ErrorBoundary fallback={fallback}>
            <Suspense fallback={<div className="size-full" />}>
              <LanternScene className="size-full" />
            </Suspense>
          </ErrorBoundary>
        </m.div>
      </Container>
      <a
        className="absolute bottom-9 left-1/2 -translate-x-1/2 text-bronze max-md:hidden [@media(max-height:700px)]:hidden"
        href="#proposito"
        aria-label="Rolar para baixo"
      >
        <ArrowDown size={28} />
      </a>
    </section>
  );
}
