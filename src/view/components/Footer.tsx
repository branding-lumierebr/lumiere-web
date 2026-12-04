import { asset } from "@core/utils/asset";

export default function Footer() {
  return (
    <footer id="contato">
      <div className="h-4 bg-[linear-gradient(90deg,var(--color-navy)_0_50%,var(--color-navy-2)_50%_75%,var(--color-bronze)_75%)] max-xs:h-3" />
      <div className="grid h-[322px] place-items-center bg-navy max-md:h-auto max-md:py-14 max-xs:pt-11 max-xs:pb-[calc(44px_+_env(safe-area-inset-bottom))]">
        <img
          src={asset("assets/images/lumiere_logo_h.png")}
          alt="Lumière Branding"
          className="h-[190px] w-auto max-w-[80%] max-md:h-[140px] max-xs:h-[110px]"
        />
      </div>
    </footer>
  );
}
