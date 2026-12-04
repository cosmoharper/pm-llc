"use client";

import { useState } from "react";
import {
  ADVANTAGE_PRODUCTS,
  advantageGeneralQuote,
  advantageTcuSizing,
} from "@/lib/quote-forms/definitions";
import { SchemaForm } from "./schema-form";

/** Advantage: pick a product first. TCUs get the sizing form; everything else gets the default quote form. */
export function AdvantageQuote() {
  const [product, setProduct] = useState<string | null>(null);

  if (!product) {
    return (
      <div className="space-y-4">
        <p className="text-[#1a1a1a] font-semibold">
          What would you like a quote on?
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {ADVANTAGE_PRODUCTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setProduct(p)}
              className="text-left border-2 border-gray-200 hover:border-[#367CA4] hover:bg-[#367CA4]/5 px-4 py-4 font-semibold text-[#1a1a1a] transition-colors"
            >
              {p}
              {p === "Temperature Control Units" && (
                <span className="block text-sm font-normal text-gray-600 mt-1">
                  TCU sizing form
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setProduct(null)}
        className="text-sm text-[#367CA4] hover:underline cursor-pointer"
      >
        ← Choose a different product
      </button>
      {product === "Temperature Control Units" ? (
        <SchemaForm definition={advantageTcuSizing} />
      ) : (
        <SchemaForm
          key={product}
          definition={advantageGeneralQuote}
          initialValues={{ product }}
        />
      )}
    </div>
  );
}
