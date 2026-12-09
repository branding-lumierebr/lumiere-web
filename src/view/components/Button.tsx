import type { ReactNode } from "react";

type Variant = "solid" | "outline";
type Size = "md" | "sm";

interface ButtonProps {
  /** Com `href` vira link; sem, um <button> (ex.: abrir o modal de contato). */
  href?: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  "aria-label"?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
}

const base =
  "inline-flex items-center justify-center gap-2.5 border-[1.5px] border-bronze font-medium transition-colors";

const sizes: Record<Size, string> = {
  md: "h-[58px] rounded-[14px] px-[30px] text-[18px] max-md:h-[52px] max-md:rounded-xl max-md:px-[22px] max-md:text-base max-xs:h-[50px] max-xs:text-[15px]",
  sm: "h-[50px] shrink-0 rounded-xl px-7 text-base",
};

const variants: Record<Variant, string> = {
  solid: "bg-bronze text-white hover:bg-bronze-soft",
  outline: "text-bronze hover:bg-bronze hover:text-white",
};

export default function Button({
  href,
  children,
  variant = "solid",
  size = "md",
  className = "",
  ...rest
}: ButtonProps) {
  const classes =
    `${base} ${sizes[size]} ${variants[variant]} ${className}`.trim();
  if (href === undefined) {
    return (
      <button type="button" className={`${classes} cursor-pointer`} {...rest}>
        {children}
      </button>
    );
  }
  return (
    <a href={href} className={classes} {...rest}>
      {children}
    </a>
  );
}
