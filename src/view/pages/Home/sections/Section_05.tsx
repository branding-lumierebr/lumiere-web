import { ArrowRight } from "lucide-react";
import { asset } from "@core/utils/asset";
import Reveal from "@view/components/Reveal";
import Button from "@view/components/Button";
import Container from "@view/components/Container";
import Eyebrow from "@view/components/Eyebrow";

export default function Section_05() {
  return (
    <section
      id="sobre"
      className="flex min-h-[532px] items-center bg-paper py-14 max-lg:min-h-0 max-md:py-12 max-md:pb-14"
    >
      <Container className="grid grid-cols-[415px_1fr] items-center gap-[85px] max-lg:grid-cols-1 max-lg:gap-10 max-md:gap-8">
        <Reveal direction="left">
          <img
            className="h-[413px] w-[415px] rounded-[32px] bg-[#ece7df] object-cover max-lg:h-auto max-lg:w-full max-lg:aspect-[4/3]"
            src={asset("assets/images/lumiere_logo_square.jpg")}
            alt="Equipe Lumière"
            loading="lazy"
            decoding="async"
          />
        </Reveal>
        <Reveal direction="right" delay={0.1}>
          <Eyebrow number="05" label="Sobre" />
          <h2 className="mb-6 max-w-[641px] text-[clamp(30px,3.2vw,44px)] leading-[1.28] max-md:mb-[18px] max-md:text-[clamp(26px,6.4vw,34px)] max-md:leading-[1.3] max-xs:text-[clamp(24px,7.4vw,30px)]">
            Toda marca merece ser compreendida antes de ser desenhada
          </h2>
          <p className="mb-8 text-xl leading-[1.45] max-md:mb-6 max-md:text-[17px]">
            Na Lumière, acreditamos que identidade vai muito além da aparência.
            É a maneira como uma ideia ganha significado, personalidade e
            presença no mundo.
            <br />
            Nosso olhar une sensibilidade estética e pensamento estratégico para
            construir marcas que não apenas sejam bonitas, mas que tenham algo
            verdadeiro a comunicar.
          </p>
          <Button href="#sobre" variant="outline" className="max-md:w-full">
            Conheça mais <ArrowRight size={22} />
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
