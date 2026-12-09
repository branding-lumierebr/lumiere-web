import { useId } from "react";
import { LANTERN_PATH, LOGO_VIEWBOX, STAR_PATH } from "./logoPaths";

interface LumiereMarkProps {
  className?: string;
  /** Liga o pêndulo da lanterna e o giro da estrela (ver `.lumiere-swing` / `.lumiere-spin`). */
  animate?: boolean;
}

/** Ícone da Lumière, inteiro em bronze (cor primária). */
export default function LumiereMark({ className, animate = false }: LumiereMarkProps) {
  // `useId` pode conter caracteres que quebram `url(#...)`.
  const maskId = `lumiere-star-${useId().replace(/[^\w-]/g, "")}`;

  return (
    <svg
      className={className}
      viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`}
      fill="none"
      role="img"
      aria-label="Lumière"
    >
      <g className={animate ? "lumiere-swing" : undefined}>
        {/* A máscara fica dentro do grupo que gira, para girar junto com a estrela. */}
        <g className={animate ? "lumiere-spin" : undefined}>
          <mask id={maskId} fill="white">
            <path d={STAR_PATH} />
          </mask>
          {/* Traço de 4 recortado pela própria forma: sobra só a metade interna (2). */}
          <path
            d={STAR_PATH}
            className="stroke-bronze"
            strokeWidth="4"
            mask={`url(#${maskId})`}
          />
        </g>
        <path d={LANTERN_PATH} className="fill-bronze" />
      </g>
    </svg>
  );
}
