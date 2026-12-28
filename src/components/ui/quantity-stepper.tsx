import { Minus, Plus, Trash2 } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/cart";

export function QuantityStepper({ name, quantity, onChange }: { name: string; quantity: number; onChange: (quantity: number) => void }) {
  const button = "grid size-9 place-items-center rounded-lg text-brand-700 transition hover:bg-brand-50 disabled:opacity-30 [&_svg]:size-4";
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-white">
      <button type="button" className={button} aria-label={quantity === 1 ? `Remove ${name}` : `One less ${name}`} onClick={() => onChange(quantity - 1)}>
        {quantity === 1 ? <Trash2 /> : <Minus />}
      </button>
      <span className="min-w-6 text-center text-sm font-bold tabular-nums">{quantity}</span>
      <button type="button" className={button} aria-label={`One more ${name}`} disabled={quantity >= MAX_QUANTITY} onClick={() => onChange(quantity + 1)}>
        <Plus />
      </button>
    </div>
  );
}
