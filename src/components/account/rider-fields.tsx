import { Field, Input } from "@/components/ui/field";

export function RiderFields({ value }: { value?: { phone: string; city: string; vehicle: string; plate: string } }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Mobile number"><Input name="phone" type="tel" placeholder="0300 1234567" defaultValue={value?.phone} required /></Field>
      <Field label="City"><Input name="city" defaultValue={value?.city ?? "Islamabad"} required maxLength={60} /></Field>
      <Field label="Vehicle"><Input name="vehicle" placeholder="70cc motorbike" defaultValue={value?.vehicle} required maxLength={60} /></Field>
      <Field label="Plate number"><Input name="plate" placeholder="ISB 1234" defaultValue={value?.plate} required maxLength={20} /></Field>
    </div>
  );
}
