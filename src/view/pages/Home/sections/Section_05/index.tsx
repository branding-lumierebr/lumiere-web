import { ArrowRight } from "lucide-react";
import { asset } from "@core/utils/asset";
import Reveal from "@view/components/Reveal";
import "./style.css";

export default function Section_05() {
  return (
    <section id="sobre" className="about">
      <div className="container about__in">
        <Reveal direction="left">
          <img
            className="about__img"
            src={asset("assets/images/lumiere_logo_square.jpg")}
            alt="Equipe Lumière"
          />
        </Reveal>
        <Reveal direction="right" delay={0.1}>
          <p className="eyebrow">
            <b>06</b> - Sobre
          </p>
          <h2 className="title">
            Toda marca merece ser compreendida antes de ser desenhada
          </h2>
          <p className="text">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip.
          </p>
          <a className="btn btn--outline" href="#sobre">
            Conheça mais <ArrowRight size={22} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
