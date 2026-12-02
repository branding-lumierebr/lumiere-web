import { ArrowRight } from "lucide-react";
import { asset } from "@core/utils/asset";
import Reveal from "@view/components/Reveal";
import "./style.css";

const palette = ["#00a3d3", "#3f93ad", "#136e87", "#e0bb3d", "#f7931e"];

export default function Section_04() {
  return (
    <section id="projetos" className="projects">
      <div className="container projects__in">
        <Reveal direction="left">
          <p className="eyebrow">
            <b>04</b> - Projetos selecionados
          </p>
          <h2 className="title">
            Marcas que
            <br />
            ganharam forma
          </h2>
          <p className="text">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip.
          </p>
          <a className="btn btn--solid" href="#projetos">
            Ver todos os projetos <ArrowRight size={22} />
          </a>
        </Reveal>
        <Reveal as="article" className="project" direction="right" delay={0.12}>
          <img
            className="project__img"
            src={asset("assets/images/natu_life_irl.jpg")}
            alt="Aplicações da marca Natu Life"
          />
          <h3>
            Natu Life
            <br />
            Identidade Visual
          </h3>
          <p>
            Uma identidade construída a partir de cores vibrantes. elementos
            cítricos e aplicações consistentes de diferentes pontos de contato.
          </p>
          <div className="project__foot">
            <div className="swatches" aria-hidden="true">
              {palette.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </div>
            <a href="#projetos">Explorar Projeto</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
