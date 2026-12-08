import { useRef } from "react";
import { m, useReducedMotion } from "motion/react";
import { asset } from "@core/utils/asset";
import Reveal from "@view/components/Reveal";
import CarouselDots from "@view/components/CarouselDots";
import Container from "@view/components/Container";
import Eyebrow from "@view/components/Eyebrow";
import {
  staggerGroup,
  staggerItem,
  viewport,
} from "@view/components/revealConfig";

const steps = [
  {
    tag: "01 / Estratégia",
    title: "Encontrar a essência",
    img: "assets/images/section_03-1.jpg",
    text: "Investigamos o universo do negócio para definir posicionamento, personalidade e direção de marca.",
  },
  {
    tag: "02 / Identidade",
    title: "Dar forma à ideia",
    img: "assets/images/section_03-2.jpg",
    text: "Criamos sistemas visuais que traduzem a essência da marca em logotipos, tipografia, cores e elementos gráficos.",
  },
  {
    tag: "03 / Aplicações",
    title: "Preparar para o mundo",
    img: "assets/images/section_03-3.jpg",
    text: "Levamos a identidade para os pontos de contato da marca, criando uma experiência visual coerente e memorável.",
  },
];

const carousel =
  "grid grid-cols-3 gap-[41px] max-lg:grid-cols-2 max-lg:gap-6 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:mx-[calc(-1*var(--gutter))] max-md:px-[var(--gutter)] max-md:[scroll-padding-inline:var(--gutter)] max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden";

export default function Section_03() {
  const cardsRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  return (
    <section className="min-h-[788px] bg-paper py-[60px] max-lg:min-h-0 max-lg:py-14 max-md:py-12 max-md:pb-14">
      <Container>
        <Reveal direction="up">
          <Eyebrow number="03" label="O que construímos" />
          <div className="mt-6 mb-14 grid grid-cols-[556px_1fr] items-center max-lg:mt-5 max-lg:mb-10 max-lg:grid-cols-1 max-md:mt-4 max-md:mb-7">
            <h2 className="text-[clamp(30px,3.2vw,44px)] leading-[1.28] max-md:text-[clamp(26px,6.4vw,34px)] max-md:leading-[1.3] max-xs:text-[clamp(24px,7.4vw,30px)]">
              Branding completo
              <br />
              para o seu negócio
            </h2>
            <p className="max-w-[800px] border-l border-muted pl-6 text-[19px] max-lg:mt-4 max-lg:border-l-0 max-lg:pl-0 max-md:text-base">
              Mais do que criar um logotipo, desenvolvemos identidades que
              conectam estratégia, estética e propósito. Cada elemento é pensado
              para construir uma marca consistente, reconhecível e preparada
              para crescer.
            </p>
          </div>
        </Reveal>
        <m.div
          ref={cardsRef}
          className={carousel}
          variants={reduce ? undefined : staggerGroup}
          initial={reduce ? undefined : "hidden"}
          whileInView={reduce ? undefined : "visible"}
          viewport={viewport}
        >
          {steps.map((s) => (
            <m.article
              key={s.tag}
              variants={reduce ? undefined : staggerItem}
              className="overflow-hidden rounded-2xl border border-line bg-white max-md:basis-[85%] max-md:shrink-0 max-md:snap-start max-xs:basis-[88%]"
            >
              <img
                src={asset(s.img)}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-[258px] w-full object-cover max-md:h-auto max-md:aspect-[16/10]"
              />
              <div className="px-5 pt-5 pb-6 max-md:px-[18px] max-md:pt-4 max-md:pb-5">
                <p className="mb-2.5 text-base uppercase tracking-[0.18em] text-bronze">
                  {s.tag}
                </p>
                <h3 className="mb-2 text-2xl font-medium max-md:text-[22px]">
                  {s.title}
                </h3>
                <p className="font-serif text-[18px] text-muted max-md:text-base">
                  {s.text}
                </p>
              </div>
            </m.article>
          ))}
        </m.div>
        <CarouselDots scroller={cardsRef} count={steps.length} />
      </Container>
    </section>
  );
}
