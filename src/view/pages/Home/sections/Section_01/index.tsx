import { ArrowDown, ArrowRight } from "lucide-react";
import { asset } from "@core/utils/asset";
import "./style.css";

export default function Section_01() {
  return (
    <section id="inicio" className="hero">
      <div className="container hero__in">
        <div>
          <p className="hero__tags">
            <span>Estratégia</span>
            <span>Identidade</span>
            <span>Propósito</span>
          </p>
          <h1>
            Sua ideia merece se tornar <span>uma marca.</span>
          </h1>
          <p className="text">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip.
          </p>
          <div className="hero__cta">
            <a className="btn btn--solid" href="#contato">
              Vamos Conversar <ArrowRight size={22} />
            </a>
            <a className="btn btn--outline" href="#projetos">
              Conheça os projetos
            </a>
          </div>
        </div>

        <img
          className="hero__art"
          src={asset("assets/images/lamp.svg")}
          alt="Ilustração de uma lanterna"
        />
      </div>
      <a className="hero__down" href="#proposito" aria-label="Rolar para baixo">
        <ArrowDown size={28} />
      </a>
    </section>
  );
}
