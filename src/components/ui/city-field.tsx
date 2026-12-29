import { cities } from "@/lib/cities";
import { Field, Select } from "./field";

export function CityField({ value }: { value?: string }) {
  return (
    <Field label="City">
      <Select name="city" defaultValue={value ?? cities[0]} required>
        {cities.map((city) => <option key={city}>{city}</option>)}
      </Select>
    </Field>
  );
}
