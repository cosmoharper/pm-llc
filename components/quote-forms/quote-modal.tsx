"use client";

import type React from "react";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export const QUOTE_HASH = "#quote";

/**
 * "Request a Quote" button that opens the vendor's form in a modal.
 * Also opens automatically when the page is loaded with #quote (used by Guidelines-page buttons).
 */
export function QuoteModal({
  title,
  vendor,
  buttonLabel = "Request a Quote",
  buttonClassName = "inline-block bg-[#367CA4] hover:bg-[#2d6a8f] text-white font-bold px-6 py-3 transition-colors",
  children,
}: {
  title: string;
  vendor: string;
  buttonLabel?: string;
  buttonClassName?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (window.location.hash === QUOTE_HASH) setOpen(true);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && window.location.hash === QUOTE_HASH) {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <button type="button" className={buttonClassName}>
          {buttonLabel}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed z-50 inset-0 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 w-full md:max-w-3xl md:max-h-[90vh] bg-white flex flex-col shadow-2xl focus:outline-none"
          aria-describedby={undefined}
        >
          <div className="flex items-center justify-between gap-4 bg-[#F9D85C] px-5 py-4 border-b-4 border-[#1a1a1a] shrink-0">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#1a1a1a]/70">
                {vendor}
              </p>
              <Dialog.Title className="text-xl md:text-2xl font-bold text-[#1a1a1a]">
                {title}
              </Dialog.Title>
            </div>
            <Dialog.Close
              className="p-1 text-[#1a1a1a] hover:bg-[#E5C654]"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto px-5 py-6 grow">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
