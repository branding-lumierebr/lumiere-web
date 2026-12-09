import { m } from "motion/react";
import { EASE } from "@view/components/revealConfig";
import { useContactModal } from "./contactStore";
import WhatsAppIcon from "./WhatsAppIcon";

/** Botão flutuante no canto inferior direito: abre o formulário que leva ao WhatsApp. */
export default function WhatsAppButton() {
  const show = useContactModal((state) => state.show);

  return (
    <m.button
      type="button"
      onClick={show}
      aria-label="Fale conosco pelo WhatsApp"
      title="Fale conosco pelo WhatsApp"
      className="fixed right-[max(var(--gutter),env(safe-area-inset-right))] bottom-[max(24px,env(safe-area-inset-bottom))] z-40 grid size-[60px] cursor-pointer place-items-center rounded-full bg-[#25d366] text-white shadow-[0_10px_30px_-8px_rgba(11,21,40,0.45)] focus-visible:outline-offset-4 max-md:size-14"
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.06 }}
      transition={{ duration: 0.5, ease: EASE, delay: 1 }}
    >
      <WhatsAppIcon size={30} />
    </m.button>
  );
}
