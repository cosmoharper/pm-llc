"use client";

import { useRef, useState } from "react";
import { Paperclip, X } from "lucide-react";
import { MAX_UPLOAD_BYTES } from "@/lib/quote-forms/types";
import { compressImage } from "./compress-image";

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/**
 * Single-file upload with a visible Clear button.
 * Photos are resized in the browser; a file that's still over the limit is rejected
 * on selection (with a message) instead of blocking the form at submit time.
 */
export function FileUploadField({
  id,
  name,
  accept,
  required,
  disabled,
  file,
  onChange,
}: {
  id: string;
  name: string;
  accept?: string;
  required?: boolean;
  disabled?: boolean;
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  const clear = () => {
    setError(undefined);
    resetInput();
    onChange(null);
  };

  const pick = async (picked: File | undefined) => {
    setError(undefined);
    if (!picked) return;
    setBusy(true);
    const f = await compressImage(picked);
    setBusy(false);
    resetInput();
    if (f.size > MAX_UPLOAD_BYTES) {
      setError(
        `${picked.name} is ${mb(f.size)} — files must be 4 MB or less. Choose a smaller file, or email it to your sales rep.`,
      );
      return;
    }
    onChange(f);
  };

  const locked = disabled || busy;

  return (
    <div>
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept={accept}
        disabled={locked}
        // Only enforce "required" natively while nothing is selected (the input itself is reset after each pick)
        required={required && !file}
        onChange={(e) => pick(e.target.files?.[0])}
        className="sr-only"
      />
      {file ? (
        <div className="flex items-center justify-between gap-3 border border-gray-300 px-3 py-2 text-sm">
          <span className="flex items-center gap-2 min-w-0">
            <Paperclip className="w-4 h-4 shrink-0 text-gray-500" />
            <span className="truncate">{file.name}</span>
            <span className="text-gray-500 shrink-0">{mb(file.size)}</span>
          </span>
          <button
            type="button"
            onClick={clear}
            disabled={disabled}
            aria-label={`Clear ${file.name}`}
            className="inline-flex items-center gap-1 shrink-0 text-gray-600 hover:text-red-600 cursor-pointer disabled:cursor-not-allowed"
          >
            <X className="w-4 h-4" /> Clear
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={`flex justify-center items-center gap-2 w-full border border-dashed border-gray-300 text-gray-600 px-5 py-2.5 transition-colors bg-gray-100 text-sm ${
            locked ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-200 cursor-pointer"
          }`}
        >
          <Paperclip className="w-4 h-4" />
          {busy ? "Preparing file…" : "Choose a file"}
        </label>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-600 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
