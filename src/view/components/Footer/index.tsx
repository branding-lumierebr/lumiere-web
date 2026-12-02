import { asset } from "@core/utils/asset";
import "./style.css";

export default function Footer() {
  return (
    <footer id="contato">
      <div className="stripe" />
      <div className="footer">
        <img
          src={asset("assets/images/lumiere_logo_h.png")}
          alt="Lumière Branding"
        />
      </div>
    </footer>
  );
}
