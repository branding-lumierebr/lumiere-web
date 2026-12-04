import { ArrowDown, ArrowRight } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { asset } from "@core/utils/asset";
import { EASE, viewport } from "@view/components/revealConfig";
import Button from "@view/components/Button";
import Container from "@view/components/Container";

export default function Section_01() {
  const reduce = useReducedMotion();
  const art = asset("assets/images/lamp.svg");

  return (
    <section
      id="inicio"
      className="relative flex min-h-[calc(100svh_-_var(--header-h))] items-center rounded-b-section bg-cream pt-10 pb-[72px] max-lg:pt-12 max-lg:pb-16 max-md:pt-9 max-md:pb-12"
    >
      <Container className="grid grid-cols-2 items-center gap-12 max-lg:grid-cols-1 max-md:gap-8">
        <div>
          <p className="mb-[26px] flex flex-wrap gap-x-8 gap-y-3 font-serif text-[22px] font-semibold tracking-[0.2em] max-md:mb-[18px] max-md:gap-x-[18px] max-md:gap-y-2 max-md:text-sm max-md:tracking-[0.14em]">
            <span>Estratégia</span>
            <span>Identidade</span>
            <span>Propósito</span>
          </p>
          <h1 className="mb-9 max-w-[640px] text-[clamp(40px,4.25vw,68px)] font-bold leading-[1.2] max-md:mb-5 max-md:text-[clamp(32px,8.5vw,48px)] max-xs:text-[clamp(30px,9vw,40px)]">
            Sua ideia merece se tornar <span className="text-bronze">uma marca.</span>
          </h1>
          <p className="mb-10 max-w-[664px] text-xl leading-[1.45] max-md:mb-7 max-md:text-[17px]">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip.
          </p>
          <div className="flex flex-wrap gap-6 max-md:flex-col max-md:items-stretch max-md:gap-3">
            <Button href="#contato" variant="solid" className="max-md:w-full">
              Vamos Conversar <ArrowRight size={22} />
            </Button>
            <Button href="#projetos" variant="outline" className="max-md:w-full">
              Conheça os projetos
            </Button>
          </div>
        </div>

        {reduce ? (
          <img
            className="w-full max-w-[400px] justify-self-center max-lg:max-w-[320px] max-md:max-w-[260px] max-xs:max-w-[210px]"
            src={art}
            alt="Ilustração de uma lanterna"
            fetchPriority="high"
            decoding="async"
          />
        ) : (
          <m.img
            className="w-full max-w-[400px] justify-self-center max-lg:max-w-[320px] max-md:max-w-[260px] max-xs:max-w-[210px]"
            src={art}
            alt="Ilustração de uma lanterna"
            fetchPriority="high"
            decoding="async"
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={viewport}
            transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
          />
        )}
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
