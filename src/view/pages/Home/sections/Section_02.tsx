import { Compass, Eye, Sparkle } from "lucide-react";
import { asset } from "@core/utils/asset";
import Reveal from "@view/components/Reveal";
import Container from "@view/components/Container";
import Eyebrow from "@view/components/Eyebrow";

const pillars = [
  {
    icon: Sparkle,
    title: "Essência",
    text: "Descobrimos o que torna seu negócio único e o que merece ser comunicado.",
  },
  {
    icon: Compass,
    title: "Direção",
    text: "Definimos como sua marca deseja se posicionar e ser percebida.",
  },
  {
    icon: Eye,
    title: "Expressão",
    text: "Transformamos estratégia em elementos visuais que dão forma à sua identidade.",
  },
];

export default function Section_02() {
  return (
    <section
      id="proposito"
      className="flex min-h-[818px] items-center bg-paper py-[62px] max-lg:min-h-0 max-lg:py-14 max-md:py-12 max-md:pb-14"
    >
      <Container className="grid grid-cols-[1fr_519px] items-center gap-[58px] max-lg:grid-cols-1 max-lg:gap-10">
        <Reveal direction="left">
          <Eyebrow number="02" label="O propósito" />
          <h2 className="mb-7 text-[clamp(30px,3.2vw,44px)] leading-[1.28] max-md:mb-5 max-md:text-[clamp(26px,6.4vw,34px)] max-md:leading-[1.3] max-xs:text-[clamp(24px,7.4vw,30px)]">
            Antes do logotipo
            <br />
            existe uma idéia.
          </h2>
          <p className="max-w-[773px] text-[19px] leading-[1.45] max-md:text-[17px]">
            Uma marca não começa nas cores, nas fontes ou nos símbolos. Começa
            naquilo que torna um negócio diferente.
            <br />
            Buscamos compreender sua essência, seus objetivos e a percepção que
            deseja construir. A partir disso, desenvolvemos uma direção criativa
            capaz de traduzir sua personalidade em uma identidade autêntica.
          </p>
          <hr className="my-10 h-px w-[190px] border-0 bg-muted max-md:my-7 max-md:w-full" />
          <div className="grid grid-cols-3 gap-6 max-md:grid-cols-1 max-md:gap-5">
            {pillars.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} direction="up" delay={i * 0.08}>
                <Icon
                  size={20}
                  strokeWidth={1.5}
                  className="mb-2.5 text-bronze"
                />
                <h3 className="text-[30px] font-normal max-md:text-2xl">
                  {title}
                </h3>
                <p className="max-w-[190px] text-[15px] text-muted max-md:max-w-none">
                  {text}
                </p>
              </Reveal>
            ))}
          </div>
        </Reveal>

        <Reveal
          className="relative h-[698px] w-[519px] overflow-hidden rounded-[100px_20px_100px_20px] after:absolute after:inset-x-0 after:bottom-0 after:h-20 after:bg-gradient-to-t after:from-[#2a2a2a] after:to-[#2a2a2a]/0 max-lg:h-auto max-lg:w-full max-lg:aspect-[4/3] max-lg:rounded-[64px_20px_64px_20px] max-md:rounded-[48px_16px_48px_16px] max-md:after:h-16 max-xs:aspect-[4/5]"
          direction="right"
          delay={0.12}
        >
          <img
            className="h-full w-full object-cover"
            src={asset("assets/images/section_02.jpg")}
            alt="Esboços de lanternas e paleta de cores"
            loading="lazy"
            decoding="async"
          />
        </Reveal>
      </Container>
    </section>
  );
}
