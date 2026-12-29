"use client";

import { ArrowRight, Banknote, CreditCard, House, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { AddressForm, type SavedAddress } from "@/components/account/address-form";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, FormError, Textarea } from "@/components/ui/field";
import { toRequest } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { placeOrder, quoteCart } from "@/server/actions";
import { EmptyCart } from "./cart-parts";
import { useCart } from "./cart-provider";

type Quote = Extract<Awaited<ReturnType<typeof quoteCart>>, { ok: true }>["data"];

const card = "rounded-md bg-white p-5 border border-line sm:p-8";
const choice = "flex cursor-pointer items-center gap-4 rounded-md border-2 border-line p-4 transition has-checked:border-ink";

export function CheckoutForm({ addresses }: { addresses: SavedAddress[] }) {
  const { cart, load, clear } = useCart();
  const router = useRouter();
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);
  const [pending, start] = useTransition();
  /** One key per checkout. Pressing the button twice sends the same key, so only one order is made. */
  const orderKey = useRef<string | null>(null);

  // Ask the server for the real prices whenever the cart changes.
  const request = JSON.stringify(toRequest(cart));
  const restaurantId = cart.restaurant?.id;
  const loadCart = useRef(load);
  useEffect(() => {
    if (!restaurantId) return;
    let current = true;
    void quoteCart(restaurantId, JSON.parse(request)).then((result) => {
      if (!current) return;
      if (!result.ok) return setError(result.error);
      setQuote(result.data);
      setError(result.data.problems[0] ?? null);
      if (result.data.problems.length) loadCart.current(result.data.cart);
    });
    return () => {
      current = false;
    };
  }, [restaurantId, request]);

  const address = addresses.find((a) => a.id === addressId);
  const otherCity = quote && address && address.city !== quote.city;

  if (placed) return <p className="py-20 text-center text-xl font-medium">Opening your order</p>;
  if (!cart.restaurant) return <div className={card}><EmptyCart /></div>;

  function submit() {
    if (!quote || !restaurantId) return;
    orderKey.current ??= crypto.randomUUID();
    const input = { restaurantId, addressId, note, method: "COD" as const, lines: toRequest(cart), expectedTotal: quote.total, idempotencyKey: orderKey.current };
    start(async () => {
      const result = await placeOrder(input);
      if (!result.ok) {
        setError(result.error);
        const fresh = await quoteCart(restaurantId, input.lines);
        if (fresh.ok) setQuote(fresh.data);
        return;
      }
      setPlaced(true);
      clear();
      router.push(`/orders/${result.data.id}`);
    });
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <fieldset className={card}>
          <legend className="float-left mb-4 w-full text-xl font-medium">Delivery address</legend>
          <div className="clear-both space-y-3">
            {addresses.map((address) => (
              <label key={address.id} className={choice}>
                <input type="radio" name="address" checked={addressId === address.id} onChange={() => setAddressId(address.id)} className="size-5 accent-ink" />
                <House className="size-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span><span className="block font-medium">{address.label}</span><span className="text-sm text-ink-soft">{address.line}, {address.area}, {address.city}</span></span>
              </label>
            ))}
            {addresses.length === 0 && <p className="text-ink-soft">Add the place where we should bring your food.</p>}
            <Button variant="outline" onClick={() => setAdding(true)}><Plus /> Add an address</Button>
          </div>
          <Field label="Note for the rider (optional)" className="mt-5">
            <Textarea rows={2} maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Gate colour, landmark or floor" />
          </Field>
        </fieldset>

        <fieldset className={card}>
          <legend className="float-left mb-4 w-full text-xl font-medium">Payment method</legend>
          <div className="clear-both space-y-3">
            <label className={choice}>
              <input type="radio" name="payment" defaultChecked className="size-5 accent-ink" />
              <Banknote className="size-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span><span className="block font-medium">Cash on delivery</span><span className="text-sm text-ink-soft">Pay the rider when your food arrives</span></span>
            </label>
            <label className={`${choice} cursor-not-allowed opacity-60`}>
              <input type="radio" name="payment" disabled className="size-5" />
              <CreditCard className="size-6 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span><span className="block font-medium">Card or mobile wallet</span><span className="text-sm text-ink-soft">Not available</span></span>
            </label>
          </div>
        </fieldset>
      </div>

      <section className={`${card} lg:sticky lg:top-22`}>
        <h2 className="mb-4 text-xl font-medium">{cart.restaurant.name}</h2>
        <ul className="mb-4 space-y-3 text-sm">
          {(quote?.cart ?? cart).lines.map((line) => (
            <li key={line.key} className="flex justify-between gap-3">
              <span>{line.quantity} × {line.name}{line.options.length > 0 && <span className="block text-xs text-ink-soft">{line.options.map((o) => o.name).join(", ")}</span>}</span>
              <span className="whitespace-nowrap">{formatMoney(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        {quote ? (
          <dl className="space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{formatMoney(quote.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Delivery fee</dt><dd>{quote.deliveryFee ? formatMoney(quote.deliveryFee) : "Free"}</dd></div>
            <div className="flex justify-between pt-2 text-xl font-medium"><dt>Total</dt><dd>{formatMoney(quote.total)}</dd></div>
          </dl>
        ) : (
          <p className="border-t border-line pt-4 text-sm text-ink-soft">Checking prices</p>
        )}
        <div className="mt-4 space-y-4">
          <FormError message={quote && !quote.isOpen ? `${cart.restaurant.name} is not taking orders right now.` : otherCity ? `${cart.restaurant.name} delivers only in ${quote.city}. Choose an address there.` : error} />
          <Button size="lg" className="w-full" disabled={pending || !quote?.isOpen || !addressId || Boolean(otherCity)} onClick={submit}>{pending ? "Placing order" : "Place order"} <ArrowRight /></Button>
          {!addressId && <p className="text-center text-sm text-ink-soft">Add an address to continue.</p>}
        </div>
      </section>

      <Dialog open={adding} onClose={() => setAdding(false)} title="Add an address">
        {adding && <AddressForm onDone={(id) => { setAddressId(id); setAdding(false); }} />}
      </Dialog>
    </div>
  );
}
