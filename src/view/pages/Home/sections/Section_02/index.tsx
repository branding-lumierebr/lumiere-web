import { Compass, Eye, Sparkle } from "lucide-react";
import { asset } from "@core/utils/asset";
import "./style.css";

const pillars = [
  { icon: Sparkle, title: "Essência", text: "oque torna seu negócio único" },
  {
    icon: Compass,
    title: "Direção",
    text: "Como sua marca quer se posicionar",
  },
  { icon: Eye, title: "Expressão", text: "Como tudo isso ganha forma visual" },
];

export default function Section_02() {
  return (
    <section id="proposito" className="purpose">
      <div className="container purpose__in">
        <div>
          <p className="eyebrow">
            <b>02</b> - O propósito
          </p>
          <h2 className="title">
            Antes do logotipo
            <br />
            existe uma idéia.
          </h2>
          <p className="text">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip.
          </p>
          <hr />
          <div className="pillars">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon size={20} strokeWidth={1.5} />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="purpose__img-wrapper">
          <img
            className="purpose__img"
            src={asset("assets/images/section_02.jpg")}
            alt="Esboços de lanternas e paleta de cores"
          />
        </div>
      </div>
    </section>
  );
}
