"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "./button";

const ToastContext = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const show = useCallback((message: string) => setToast({ id: Date.now(), message }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center lg:bottom-8">
        {toast && (
          <p key={toast.id} className="animate-toast rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white shadow-lift">
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext>
  );
}

/** A button whose backend does not exist yet. It says so instead of pretending. */
export function ComingSoonButton({ feature, module, ...props }: Omit<ComponentProps<typeof Button>, "onClick"> & { feature: string; module: number }) {
  const toast = useToast();
  return <Button {...props} onClick={() => toast(`${feature} arrives in Module ${module}.`)} />;
}
