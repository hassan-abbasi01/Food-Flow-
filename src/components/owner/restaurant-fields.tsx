import { LocationField } from "@/components/map/location-field";
import { CityField } from "@/components/ui/city-field";
import { Field, Input, Textarea } from "@/components/ui/field";
import { PhotoField } from "@/components/owner/photo-field";

type Value = { name: string; tagline: string; about: string; cuisines: string[]; image: string; phone: string; address: string; area: string; city: string; lat: number; lng: number };

export function RestaurantFields({ value }: { value?: Value }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Restaurant name"><Input name="name" defaultValue={value?.name} required minLength={2} maxLength={60} /></Field>
        <Field label="Mobile number"><Input name="phone" type="tel" placeholder="0300 1234567" defaultValue={value?.phone} required /></Field>
      </div>
      <Field label="Short line"><Input name="tagline" placeholder="Stone-baked pizza with slow dough" defaultValue={value?.tagline} required minLength={5} maxLength={80} /></Field>
      <Field label="About"><Textarea name="about" defaultValue={value?.about} required minLength={10} maxLength={500} /></Field>
      <Field label="Cuisines" hint="Separate them with commas, up to 5"><Input name="cuisines" placeholder="Pizza, Italian" defaultValue={value?.cuisines.join(", ")} required /></Field>
      <PhotoField initial={value?.image} />
      <Field label="Address"><Input name="address" defaultValue={value?.address} required minLength={5} maxLength={160} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Area"><Input name="area" placeholder="F-7" defaultValue={value?.area} required minLength={2} maxLength={60} /></Field>
        <CityField value={value?.city} />
      </div>
      <LocationField initial={value ? [value.lat, value.lng] : null} />
    </>
  );
}
