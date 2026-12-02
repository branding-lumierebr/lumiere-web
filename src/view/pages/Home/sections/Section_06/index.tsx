import { Star } from "lucide-react";
import { m } from "motion/react";
import Reveal from "@view/components/Reveal";
import {
  staggerGroup,
  staggerItem,
  viewport,
} from "@view/components/revealConfig";
import "./style.css";

const reviews = [0, 1, 2];

export default function Section_06() {
  return (
    <section className="reviews">
      <div className="container">
        <Reveal direction="up">
          <p className="eyebrow">
            <b>07</b> - Depoimentos
          </p>
          <h2 className="title">
            Experiências reais
            <br />
            de quem construiu sua marca
          </h2>
        </Reveal>
        <m.div
          className="cards"
          variants={staggerGroup}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
        >
          {reviews.map((r) => (
            <m.figure variants={staggerItem} className="review" key={r}>
              <p>
                “Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. “
              </p>
              <figcaption className="review__who">
                <i />
                <div>
                  <strong>Fulano de tal</strong>
                  <span>Empresa xyz ltda</span>
                  <div className="stars" aria-label="5 de 5 estrelas">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} size={16} fill="currentColor" />
                    ))}
                  </div>
                </div>
              </figcaption>
            </m.figure>
          ))}
        </m.div>
      </div>
    </section>
  );
}
