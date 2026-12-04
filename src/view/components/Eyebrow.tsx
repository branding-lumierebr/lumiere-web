interface EyebrowProps {
  number: string;
  label: string;
}

export default function Eyebrow({ number, label }: EyebrowProps) {
  return (
    <p className="mb-5 text-[17px] tracking-[0.16em] uppercase text-ink max-md:mb-3 max-md:text-sm max-md:tracking-[0.14em]">
      <b className="mr-1.5 text-bronze">{number}</b> - {label}
    </p>
  );
}
