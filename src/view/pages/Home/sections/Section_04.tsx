import { ArrowRight } from "lucide-react";
import { asset } from "@core/utils/asset";
import Reveal from "@view/components/Reveal";
import Button from "@view/components/Button";
import Container from "@view/components/Container";
import Eyebrow from "@view/components/Eyebrow";

const palette = ["#00a3d3", "#3f93ad", "#136e87", "#e0bb3d", "#f7931e"];

export default function Section_04() {
  return (
    <section
      id="projetos"
      className="min-h-[677px] bg-cream py-[60px] max-lg:min-h-0 max-lg:py-14 max-md:py-12 max-md:pb-14"
    >
      <Container className="grid grid-cols-[485px_1fr] items-start gap-[41px] max-lg:grid-cols-1 max-lg:gap-10 max-md:gap-8">
        <Reveal direction="left">
          <Eyebrow number="04" label="Projetos selecionados" />
          <h2 className="text-[clamp(30px,3.2vw,44px)] leading-[1.28] max-md:text-[clamp(26px,6.4vw,34px)] max-md:leading-[1.3] max-xs:text-[clamp(24px,7.4vw,30px)]">
            Marcas que
            <br />
            ganharam forma
          </h2>
          <p className="my-6 mb-10 text-[19px] leading-[1.45] max-md:my-[18px] max-md:mb-7 max-md:text-[17px]">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip.
          </p>
          <Button href="#projetos" variant="solid">
            Ver todos os projetos <ArrowRight size={22} />
          </Button>
        </Reveal>

        <Reveal
          as="article"
          className="min-w-0"
          direction="right"
          delay={0.12}
        >
          <img
            className="mb-6 h-[253px] w-full rounded-[24px_24px_80px_24px] object-cover max-md:mb-[18px] max-md:h-auto max-md:aspect-[4/3] max-md:rounded-[20px_20px_48px_20px] max-xs:aspect-square"
            src={asset("assets/images/natu_life_irl.jpg")}
            alt="Aplicações da marca Natu Life"
            loading="lazy"
            decoding="async"
          />
          <h3 className="text-[32px] font-normal leading-[1.3] max-md:text-[26px]">
            Natu Life
            <br />
            Identidade Visual
          </h3>
          <p className="mt-2 text-[19px] text-muted max-md:text-base">
            Uma identidade construída a partir de cores vibrantes. elementos
            cítricos e aplicações consistentes de diferentes pontos de contato.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 max-md:mt-6 max-xs:justify-start">
            <div className="flex gap-2" aria-hidden="true">
              {palette.map((c) => (
                <i
                  key={c}
                  className="block size-[38px] rounded-full max-md:size-[30px]"
                  style={{ background: c }}
                />
              ))}
            </div>
            <a
              href="#projetos"
              className="text-[19px] underline max-md:inline-flex max-md:min-h-11 max-md:items-center max-md:text-base"
            >
              Explorar Projeto
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
