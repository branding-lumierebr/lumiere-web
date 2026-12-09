import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { asset } from "@core/utils/asset";
import { EASE } from "./revealConfig";
import Button from "./Button";
import { useContactModal } from "./contact/contactStore";

const links = [
  { label: "Início", href: "#inicio" },
  { label: "Projetos", href: "#projetos" },
  { label: "Contatos", href: "#contato" },
  { label: "Sobre Nós", href: "#sobre" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const showContact = useContactModal((state) => state.show);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Mantém --header-h sincronizado com a altura real do header.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const sync = () =>
      document.documentElement.style.setProperty(
        "--header-h",
        `${el.offsetHeight}px`,
      );

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Fecha o menu ao voltar para o layout desktop.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1025px)");
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Esc, travamento de scroll e foco inicial no menu.
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "contain";
    wasOpen.current = true;
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      document.body.style.overscrollBehavior = "";
    };
  }, [open]);

  // Devolve o foco ao botão que abriu o menu.
  useEffect(() => {
    if (open || !wasOpen.current) return;
    wasOpen.current = false;
    toggleRef.current?.focus();
  }, [open]);

  const logo = asset("assets/images/lumiere_logo_h.png");

  return (
    <header ref={headerRef} className="sticky top-0 z-50 h-fit bg-navy py-3 max-lg:py-2">
      <div className="mx-auto flex w-[min(1370px,calc(100%_-_2*var(--gutter)))] items-center justify-between gap-6 py-4 max-lg:py-1.5">
        <a className="inline-flex shrink-0" href="#inicio" aria-label="Lumière Branding">
          <img src={logo} alt="Lumière Branding" className="h-16 w-auto max-lg:h-12" />
        </a>

        <nav
          className="flex gap-10 font-serif text-xl tracking-[0.06em] text-[#e8e0d2] max-lg:hidden"
          aria-label="Principal"
        >
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={i === 0 ? "page" : undefined}
              className="hover:text-bronze aria-[current=page]:text-bronze"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <Button
          variant="outline"
          size="sm"
          className="max-lg:hidden"
          onClick={showContact}
        >
          Iniciar um Projeto <ArrowRight size={18} />
        </Button>

        <button
          ref={toggleRef}
          type="button"
          className="inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#e8e0d2]/30 text-[#e8e0d2] hover:border-bronze hover:text-bronze lg:hidden"
          aria-label="Abrir menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(true)}
        >
          <Menu size={26} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain bg-navy pt-[max(12px,env(safe-area-inset-top))] pr-[var(--gutter)] pb-[calc(28px_+_env(safe-area-inset-bottom))] pl-[var(--gutter)]"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between">
              <img
                src={logo}
                alt="Lumière Branding"
                className="h-14 w-auto max-xs:h-12"
              />
              <button
                ref={closeRef}
                type="button"
                className="grid size-12 cursor-pointer place-items-center rounded-xl border border-[#e8e0d2]/30 text-[#e8e0d2] hover:border-bronze hover:text-bronze"
                aria-label="Fechar menu"
                onClick={() => setOpen(false)}
              >
                <X size={26} />
              </button>
            </div>

            <nav className="flex flex-col pt-7" aria-label="Mobile">
              {links.map((l, i) => (
                <m.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-white/[0.08] py-4 font-serif text-[26px] tracking-[0.04em] text-[#e8e0d2] hover:text-bronze focus-visible:text-bronze max-md:text-[22px] max-xs:text-[21px]"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.08 + i * 0.06,
                    duration: 0.4,
                    ease: EASE,
                  }}
                >
                  {l.label}
                </m.a>
              ))}
              <m.div
                className="mt-7"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.08 + links.length * 0.06,
                  duration: 0.4,
                  ease: EASE,
                }}
              >
                <Button
                  variant="solid"
                  className="w-full"
                  onClick={() => {
                    setOpen(false);
                    showContact();
                  }}
                >
                  Iniciar um Projeto <ArrowRight size={20} />
                </Button>
              </m.div>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
