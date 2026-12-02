import { ArrowRight } from "lucide-react";
import { asset } from "@core/utils/asset";
import "./style.css";

const links = [
  { label: "Início", href: "#inicio" },
  { label: "Projetos", href: "#projetos" },
  { label: "Contatos", href: "#contato" },
  { label: "Sobre Nós", href: "#sobre" },
];

export default function Header() {
  return (
    <header className="header">
      <div className="flex p-5 h-fit justify-around items-center">
        <a href="#inicio" aria-label="Lumière Branding" className="">
          <img
            src={asset("assets/images/lumiere_logo_h.png")}
            alt="Lumière Branding"
            className="h-16"
          />
        </a>

        <nav className="header__nav" aria-label="Principal">
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={i === 0 ? "page" : undefined}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <a className="btn btn--outline" href="#contato">
          Iniciar um Projeto <ArrowRight size={18} />
        </a>
      </div>
    </header>
  );
}
