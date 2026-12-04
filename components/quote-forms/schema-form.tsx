"use client";

import type React from "react";
import { useRef, useState } from "react";
import {
  MAX_UPLOAD_BYTES,
  type FormField,
  type QuoteFormDefinition,
} from "@/lib/quote-forms/types";
import {
  ConsentNote,
  FieldLabel,
  NewSectionHeading,
  StateSelect,
  SubmitStatus,
  inputClass,
} from "./form-controls";
import { FileUploadField } from "./file-upload-field";
import { useBotGuard } from "@/components/bot-guard";

export function SchemaForm({
  definition,
  initialValues = {},
}: {
  definition: QuoteFormDefinition;
  initialValues?: Record<string, string>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [resetCount, setResetCount] = useState(0); // remounts upload fields after a successful submit
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [error, setError] = useState<string>();
  const guard = useBotGuard();

  const set = (name: string, value: string) =>
    setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("idle");
    setError(undefined);

    const totalBytes = Object.values(files).reduce(
      (sum, f) => sum + (f?.size ?? 0),
      0,
    );
    if (totalBytes > MAX_UPLOAD_BYTES) {
      setStatus("error");
      setError(
        "Attachments must total 4 MB or less — clear one of the files below, or email larger drawings to your sales rep.",
      );
      return;
    }

    const body = new FormData();
    body.append("formId", definition.id);
    body.append("payload", JSON.stringify(values));
    for (const [name, file] of Object.entries(files))
      if (file) body.append(name, file);

    setIsSubmitting(true);
    let ok = false;
    try {
      body.append("bot", JSON.stringify(await guard.getProof()));
      const res = await fetch("/api/quote-form", { method: "POST", body });
      if (res.ok) {
        ok = true;
        setStatus("success");
        setValues(initialValues);
        setFiles({});
        setResetCount((n) => n + 1);
        formRef.current?.reset();
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error);
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      setIsSubmitting(false);
      guard.reset(ok);
    }
  };

  const renderField = (field: FormField, index: number, numbered?: boolean, singleColumn?: boolean) => {
    const id = `${definition.id}-${field.name}`;
    const common = {
      id,
      name: field.name,
      required: field.required,
      disabled: isSubmitting,
    };
    const value = values[field.name] ?? "";
    const prefix = numbered ? `(${index + 1})` : undefined;

    let control: React.ReactNode;
    switch (field.kind) {
      case "textarea":
        control = (
          <textarea
            {...common}
            rows={5}
            value={value}
            onChange={(e) => set(field.name, e.target.value)}
            className={`${inputClass} resize-y`}
          />
        );
        break;
      case "select":
        control = (
          <select
            {...common}
            value={value}
            onChange={(e) => set(field.name, e.target.value)}
            className={inputClass}
          >
            <option value="">Choose…</option>
            {field.options?.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        );
        break;
      case "state":
        control = (
          <StateSelect
            {...common}
            value={value}
            onChange={(e) => set(field.name, e.target.value)}
          />
        );
        break;
      case "radio":
        return (
          <fieldset
            key={field.name}
            className={!singleColumn && field.full ? "md:col-span-2" : ""}
          >
            <legend className="block text-xs text-gray-600 mb-1.5">
              {prefix && <span className="text-gray-600 mr-1">{prefix}</span>}
              {field.label}
              {field.required && <span className="text-red-600"> *</span>}
            </legend>
            <div className="flex flex-col gap-2">
              {field.options?.map((o) => (
                <label
                  key={o}
                  className="inline-flex items-center gap-2 text-[#1a1a1a] cursor-pointer"
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={o}
                    checked={value === o}
                    required={field.required}
                    disabled={isSubmitting}
                    onChange={() => set(field.name, o)}
                    className="accent-[#367CA4] w-4 h-4"
                  />
                  {o}
                </label>
              ))}
            </div>
          </fieldset>
        );
      case "file":
        control = (
          <FileUploadField
            key={resetCount}
            id={id}
            name={field.name}
            required={field.required}
            disabled={isSubmitting}
            accept={
              field.accept ??
              "image/*,.heic,.heif,.pdf,.dwg,.dxf,.step,.stp,.doc,.docx,.xls,.xlsx"
            }
            file={files[field.name] ?? null}
            onChange={(file) =>
              setFiles((f) => ({ ...f, [field.name]: file }))
            }
          />
        );
        break;
      default:
        control = (
          <input
            {...common}
            type={field.kind}
            value={value}
            placeholder={field.placeholder}
            onChange={(e) => set(field.name, e.target.value)}
            className={inputClass}
            autoComplete={
              field.name === "email"
                ? "email"
                : field.name === "phone"
                  ? "tel"
                  : field.name === "name"
                    ? "name"
                    : field.name === "company"
                      ? "organization"
                      : undefined
            }
          />
        );
    }

    return (
      <div
        key={field.name}
        className={
          !singleColumn && (field.full || field.kind === "textarea") ? "md:col-span-2" : ""
        }
      >
        <FieldLabel
          htmlFor={id}
          label={field.label}
          required={field.required}
          unit={field.unit}
          prefix={prefix}
        />
        {control}
        {field.help && (
          <p className="text-xs text-gray-500 mt-1">{field.help}</p>
        )}
      </div>
    );
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="space-y-8 scroll-mt-24"
      noValidate={false}
    >
      <section className="space-y-2">
        <SubmitStatus status={status} error={error} />
        {definition.intro && (
          <p className="text-[#1a1a1a]">{definition.intro}</p>
        )}
        <p className="text-sm text-gray-600">
          <span className="text-red-600">*</span> Indicates required field
        </p>
      </section>

      {definition.sections.map((section, si) => (
        <section key={section.title} className="space-y-4">
          <NewSectionHeading
            number={String(si + 1)}
            title={section.title}
            description={section.description}
          />
          <div className={`grid gap-x-6 gap-y-4 ${section.columns === 1 ? "grid-cols-1" : "md:grid-cols-2"}`}>
            {section.fields.map((f, i) => renderField(f, i, section.numbered, section.columns === 1))}
          </div>
        </section>
      ))}

      {guard.fields}
      <ConsentNote />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-black hover:bg-black/80 text-white px-5 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isSubmitting ? "Submitting…" : (definition.submitLabel ?? "Submit")}
      </button>
    </form>
  );
}
