import Image from "next/image";
import { photoName, photos } from "@/lib/photos";

export function PhotoField({ initial = photos[0] }: { initial?: string }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold">Photo</legend>
      <div className="mt-1.5 flex gap-2 overflow-x-auto p-1">
        {photos.map((photo) => (
          <label key={photo} className="relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-3 border-transparent has-checked:border-brand-600 has-focus-visible:outline-2">
            <input type="radio" name="image" value={photo} defaultChecked={photo === initial} className="sr-only" aria-label={photoName(photo)} />
            <Image src={photo} alt="" fill sizes="80px" className="object-cover" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
