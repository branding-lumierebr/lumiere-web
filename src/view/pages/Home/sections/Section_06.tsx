import { useRef } from "react";
import { Star } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import Reveal from "@view/components/Reveal";
import CarouselDots from "@view/components/CarouselDots";
import Container from "@view/components/Container";
import Eyebrow from "@view/components/Eyebrow";
import {
  staggerGroup,
  staggerItem,
  viewport,
} from "@view/components/revealConfig";

const reviews = [
  {
    name: "Felipe Caetano",
    company_name: "Ducky Code",
    photo: "",
    depoiment:
      "Trabalho sensacional, o pessoal da lumiere guiou nosso processo com muito profissionalismo, apresentou muita coisa que nem sabiamos que queriamos. Hoje temos a segurrança de olhar nossa marca e sentir satisfação por conta da qualidade!",
  },
];

const carousel =
  "grid grid-cols-3 gap-[41px] max-lg:grid-cols-2 max-lg:gap-6 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:mx-[calc(-1*var(--gutter))] max-md:px-[var(--gutter)] max-md:[scroll-padding-inline:var(--gutter)] max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden";

export default function Section_06() {
  const cardsRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  return (
    <section className="min-h-[613px] bg-cream py-[60px] max-lg:min-h-0 max-lg:py-14 max-md:py-12 max-md:pb-14">
      <Container>
        <Reveal direction="up">
          <Eyebrow number="06" label="Depoimentos" />
          <h2 className="mb-12 text-[clamp(30px,3.2vw,44px)] leading-[1.28] max-md:mb-7 max-md:text-[clamp(26px,6.4vw,34px)] max-md:leading-[1.3] max-xs:text-[clamp(24px,7.4vw,30px)]">
            Experiências reais
            <br />
            de quem construiu sua marca
          </h2>
        </Reveal>
        <m.div
          ref={cardsRef}
          className={carousel}
          variants={reduce ? undefined : staggerGroup}
          initial={reduce ? undefined : "hidden"}
          whileInView={reduce ? undefined : "visible"}
          viewport={viewport}
        >
          {reviews.map((r, i) => (
            <m.figure
              key={i}
              variants={reduce ? undefined : staggerItem}
              className="flex flex-col gap-5 rounded-2xl border border-line bg-white px-6 py-5 max-md:basis-[85%] max-md:shrink-0 max-md:snap-start max-xs:basis-[88%]"
            >
              <p className="font-serif text-xl leading-[1.35] max-md:text-[17px]">
                "{r.depoiment}"
              </p>
              <figcaption className="flex items-center gap-4">
                <i className="size-14 shrink-0 rounded-full bg-[#ece7df] max-md:size-12" />
                <div>
                  <strong className="block text-lg max-md:text-base">
                    {r.name}
                  </strong>
                  <span className="text-lg text-muted max-md:text-base">
                    {r.company_name}
                  </span>
                  <div
                    className="mt-0.5 flex gap-0.5 text-bronze"
                    aria-label="5 de 5 estrelas"
                  >
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} size={16} fill="currentColor" />
                    ))}
                  </div>
                </div>
              </figcaption>
            </m.figure>
          ))}
        </m.div>
        <CarouselDots scroller={cardsRef} count={reviews.length} />
      </Container>
    </section>
  );
}
