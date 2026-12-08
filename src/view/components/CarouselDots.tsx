import { useEffect, useState, type RefObject } from "react";

interface CarouselDotsProps {
  scroller: RefObject<HTMLElement | null>;
  count: number;
}

/**
 * Indicador de página para os carrosséis com scroll-snap.
 * Visível apenas abaixo de 768px.
 */
export default function CarouselDots({ scroller, count }: CarouselDotsProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;

    const items = Array.from(root.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = items.indexOf(entry.target as HTMLElement);
          if (index >= 0) setActive(index);
        }
      },
      { root, threshold: 0.6 },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [scroller, count]);

  return (
    <div
      className="mt-5 hidden items-center justify-center gap-2 max-xs:mt-4 max-md:flex"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <i
          key={i}
          className={`h-2 rounded-full transition-[width,background-color] duration-200 ${
            i === active ? "w-[22px] bg-bronze" : "w-2 bg-line"
          }`}
        />
      ))}
    </div>
  );
}
