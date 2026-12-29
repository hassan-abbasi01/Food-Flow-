"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Uses the browser's own <dialog>, which handles focus and the Escape key for us. */
export function Dialog({ open, onClose, title, children, sheet = false }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Slide up from the bottom, for phones. */
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={cn(
        "max-h-[88dvh] overflow-y-auto bg-white text-ink shadow-modal open:animate-rise",
        sheet ? "mt-auto w-full max-w-none rounded-t-md" : "m-auto w-[calc(100%-2rem)] max-w-md rounded-md",
      )}
    >
      <div className="p-5 sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-medium">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full hover:bg-ink/5">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
