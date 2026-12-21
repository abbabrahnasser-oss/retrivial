import { Sparkles } from "lucide-react";

/** Logo NEXORA (mêmes proportions que la maquette : carré arrondi + étoile). */
export default function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span
      className="brand-mark"
      aria-hidden
      style={{ width: size, height: size, borderRadius: size * 0.3 }}
    >
      <Sparkles size={size * 0.56} strokeWidth={2.3} />
    </span>
  );
}
