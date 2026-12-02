import { m } from "motion/react";
import { asset } from "@core/utils/asset";
import Reveal from "@view/components/Reveal";
import {
  staggerGroup,
  staggerItem,
  viewport,
} from "@view/components/revealConfig";
import "./style.css";

const steps = [
  {
    tag: "01 / Estratégia",
    title: "Encontrar a essência",
    img: "assets/images/section_03-1.jpg",
  },
  {
    tag: "02 / Identidade",
    title: "Dar forma à ideia",
    img: "assets/images/section_03-2.jpg",
  },
  {
    tag: "03 / Aplicações",
    title: "Preparar para o mundo",
    img: "assets/images/section_03-3.jpg",
  },
];

export default function Section_03() {
  return (
    <section className="build">
      <div className="container">
        <Reveal direction="up">
          <p className="eyebrow">
            <b>03</b> - O que construímos
          </p>
          <div className="build__head">
            <h2 className="title">
              Branding completo
              <br />
              para o seu negócio
            </h2>
            <p>
              Mais que um logotipo, criamos um sistema completo de identidade,
              estratégia e aplicações para que sua marca funcione em todos os
              pontos de contato, do digital ao físico.
            </p>
          </div>
        </Reveal>
        <m.div
          className="cards"
          variants={staggerGroup}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
        >
          {steps.map((s) => (
            <m.article variants={staggerItem} className="card" key={s.tag}>
              <img src={asset(s.img)} alt="" />
              <div className="card__body">
                <p className="card__tag">{s.tag}</p>
                <h3>{s.title}</h3>
                <p>“Lorem ipsum dolor sit amet, consectetur adipiscing elit“</p>
              </div>
            </m.article>
          ))}
        </m.div>
      </div>
    </section>
  );
}
