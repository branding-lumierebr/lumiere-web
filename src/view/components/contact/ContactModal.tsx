import { useEffect, useId, useRef } from "react";
import { AnimatePresence, m } from "motion/react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { openWhatsApp } from "@core/utils/whatsapp";
import { EASE } from "@view/components/revealConfig";
import { useContactModal } from "./contactStore";
import WhatsAppIcon from "./WhatsAppIcon";

const SERVICE_MAX = 500;

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(80, "Use no máximo 80 caracteres."),
  company: z.string().trim().max(100, "Use no máximo 100 caracteres."),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Informe um e-mail válido.",
    ),
  service: z
    .string()
    .trim()
    .min(1, "Conte qual serviço você procura.")
    .max(SERVICE_MAX, `Use no máximo ${SERVICE_MAX} caracteres.`),
});

type ContactForm = z.infer<typeof schema>;

const EMPTY: ContactForm = { name: "", company: "", email: "", service: "" };

/** Mensagem do WhatsApp com tudo o que foi preenchido (campos opcionais vazios ficam de fora). */
function composeMessage({ name, company, email, service }: ContactForm) {
  const details = [
    `*Nome:* ${name}`,
    company && `*Empresa:* ${company}`,
    email && `*E-mail:* ${email}`,
    `*Serviço desejado:* ${service}`,
  ].filter(Boolean);
  return [
    "Olá, Lumière! Gostaria de conversar sobre um projeto.",
    "",
    ...details,
  ].join("\n");
}

const field =
  "w-full rounded-xl border-[1.5px] border-line bg-white px-4 py-3 text-base text-ink transition-colors placeholder:text-muted/60 hover:border-bronze-soft focus:border-bronze focus:outline-none aria-[invalid=true]:border-[#b3412e]";
const label = "mb-1.5 block text-[15px] font-medium text-ink";
const errorText = "mt-1.5 text-sm text-[#b3412e]";

function ContactDialog() {
  const hide = useContactModal((state) => state.hide);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const ids = {
    name: useId(),
    company: useId(),
    email: useId(),
    service: useId(),
  };

  const {
    register,
    handleSubmit,
    control,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });
  const serviceLength = useWatch({ control, name: "service" }).length;

  // Esc fecha, Tab fica preso no modal, scroll da página travado e foco devolvido ao fechar.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Depois do quadro: o menu mobile, se estava aberto, devolve o foco ao próprio botão antes.
    const frame = requestAnimationFrame(() => setFocus("name"));

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        hide();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        "button:not([disabled]), input, textarea",
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus();
    };
  }, [hide, setFocus]);

  const onSubmit = (data: ContactForm) => {
    openWhatsApp(composeMessage(data));
    hide();
  };

  return (
    <m.div
      className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto p-[var(--gutter)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <div
        className="fixed inset-0 bg-navy/60 backdrop-blur-[3px]"
        onClick={hide}
        aria-hidden="true"
      />
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-[540px] rounded-[24px_24px_64px_24px] bg-paper px-9 pt-8 pb-9 shadow-[0_30px_80px_-20px_rgba(11,21,40,0.55)] max-md:rounded-[20px_20px_40px_20px] max-md:px-6 max-md:pt-6 max-md:pb-7"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <button
          type="button"
          onClick={hide}
          aria-label="Fechar"
          className="absolute top-5 right-5 grid size-10 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-bronze"
        >
          <X size={22} />
        </button>

        <h2
          id={titleId}
          className="pr-10 text-[30px] leading-[1.2] max-md:text-[25px]"
        >
          Vamos conversar
        </h2>
        <p className="mt-2 mb-7 text-[17px] leading-[1.45] text-muted max-md:mb-5 max-md:text-base">
          Conte um pouco sobre você e o que procura. A conversa continua no
          WhatsApp.
        </p>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5 max-md:gap-4"
        >
          <div>
            <label htmlFor={ids.name} className={label}>
              Nome
            </label>
            <input
              id={ids.name}
              className={field}
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${ids.name}-error` : undefined}
              {...register("name")}
            />
            {errors.name && (
              <p id={`${ids.name}-error`} className={errorText}>
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <div>
              <label htmlFor={ids.company} className={label}>
                Empresa{" "}
                <span className="font-normal text-muted">(opcional)</span>
              </label>
              <input
                id={ids.company}
                className={field}
                autoComplete="organization"
                aria-invalid={Boolean(errors.company)}
                {...register("company")}
              />
              {errors.company && (
                <p className={errorText}>{errors.company.message}</p>
              )}
            </div>
            <div>
              <label htmlFor={ids.email} className={label}>
                E-mail{" "}
                <span className="font-normal text-muted">(opcional)</span>
              </label>
              <input
                id={ids.email}
                type="email"
                inputMode="email"
                className={field}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? `${ids.email}-error` : undefined
                }
                {...register("email")}
              />
              {errors.email && (
                <p id={`${ids.email}-error`} className={errorText}>
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor={ids.service} className={label}>
              Tipo de serviço desejado
            </label>
            <textarea
              id={ids.service}
              rows={4}
              maxLength={SERVICE_MAX}
              placeholder="Ex.: identidade visual para uma nova marca de cosméticos"
              className={`${field} resize-none`}
              aria-invalid={Boolean(errors.service)}
              aria-describedby={`${ids.service}-count${errors.service ? ` ${ids.service}-error` : ""}`}
              {...register("service")}
            />
            <div className="mt-1.5 flex justify-between gap-4 text-sm">
              <span id={`${ids.service}-error`} className="text-[#b3412e]">
                {errors.service?.message}
              </span>
              <span
                id={`${ids.service}-count`}
                className="shrink-0 text-muted tabular-nums"
              >
                {serviceLength}/{SERVICE_MAX}
              </span>
            </div>
          </div>

          <div className="mt-2 flex justify-end gap-3 max-md:flex-col-reverse max-md:items-stretch">
            <button
              type="button"
              onClick={hide}
              className="inline-flex h-[52px] cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-bronze px-6 font-medium text-bronze transition-colors hover:bg-bronze hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-bronze bg-bronze px-6 font-medium text-white transition-colors hover:bg-bronze-soft disabled:opacity-60"
            >
              <WhatsAppIcon size={20} /> Enviar
            </button>
          </div>
        </form>
      </m.div>
    </m.div>
  );
}

/** Modal de contato: montado uma vez no layout e aberto por qualquer botão de chamada. */
export default function ContactModal() {
  const open = useContactModal((state) => state.open);
  return <AnimatePresence>{open && <ContactDialog />}</AnimatePresence>;
}
