/**
 * Número do WhatsApp da Lumière no formato internacional, só dígitos: código do país + DDD + número
 * (ex.: 5511999999999). Sem "+", espaços, parênteses ou zeros à esquerda.
 */
export const WHATSAPP_NUMBER = "5562920004722";

/**
 * Link oficial de conversa direta do WhatsApp (https://faq.whatsapp.com/5913398998672934):
 * `https://wa.me/<número>?text=<mensagem codificada em URL>`.
 */
export function whatsappUrl(message: string, phone = WHATSAPP_NUMBER) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Abre a conversa numa nova aba; se o navegador bloquear o pop-up, segue na mesma aba. */
export function openWhatsApp(message: string) {
  const url = whatsappUrl(message);
  const tab = window.open(url, "_blank", "noopener,noreferrer");
  if (!tab) window.location.href = url;
}
