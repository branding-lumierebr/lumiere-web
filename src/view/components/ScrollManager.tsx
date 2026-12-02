import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * Controla a rolagem ao trocar de rota ou navegar para uma âncora.
 * Âncoras nativas (`<a href="#id">`) continuam funcionando pelo navegador;
 * este componente cobre os casos de `<Link to="/#id">` e troca de rota.
 */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(
        decodeURIComponent(hash.slice(1)),
      );
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
