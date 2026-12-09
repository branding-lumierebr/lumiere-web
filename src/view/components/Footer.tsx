import { asset } from "@core/utils/asset";
import Button from "./Button";
import { useContactModal } from "./contact/contactStore";
import WhatsAppIcon from "./contact/WhatsAppIcon";
import InstagramIcon from "./InstagramIcon";

const INSTAGRAM_URL = "https://www.instagram.com/lumiere_brandingdesing/";

export default function Footer() {
  const showContact = useContactModal((state) => state.show);

  return (
    <footer id="contato">
      <div className="h-4 bg-[linear-gradient(90deg,var(--color-navy)_0_50%,var(--color-navy-2)_50%_75%,var(--color-bronze)_75%)] max-xs:h-3" />
      <div className="flex min-h-[322px] flex-col items-center justify-center gap-8 bg-navy py-14 max-md:gap-7 max-xs:pt-11 max-xs:pb-[calc(44px_+_env(safe-area-inset-bottom))]">
        <img
          src={asset("assets/images/lumiere_logo_h.png")}
          alt="Lumière Branding"
          className="h-[190px] w-auto max-w-[80%] max-md:h-[140px] max-xs:h-[110px]"
        />
        <div className="flex flex-wrap justify-center gap-4 max-md:w-full max-md:flex-col max-md:items-stretch max-md:px-[var(--gutter)]">
          <Button variant="outline" onClick={showContact}>
            <WhatsAppIcon size={22} /> Fale conosco
          </Button>
          <Button
            href={INSTAGRAM_URL}
            variant="outline"
            target="_blank"
            rel="noopener noreferrer"
          >
            <InstagramIcon size={22} /> Instagram
          </Button>
        </div>
      </div>
    </footer>
  );
}
