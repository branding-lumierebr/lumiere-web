import { ArrowRight } from "lucide-react";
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
      <div className="header__in">
        <a href="#inicio" aria-label="Lumière Branding">
          <img
            className="header__logo"
            src="/assets/images/lumiere_logo_h.png"
            alt="Lumière Branding"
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
