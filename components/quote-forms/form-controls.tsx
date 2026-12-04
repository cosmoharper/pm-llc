"use client";

import type React from "react";
import { US_STATES } from "@/lib/us-states";

export const inputClass =
  "w-full px-3 py-2.5 border border-gray-300 bg-white text-[#1a1a1a] focus:outline-none focus:border-[#367CA4] focus:ring-1 focus:ring-[#367CA4] disabled:bg-white disabled:text-gray-400 disabled:cursor-not-allowed";

export function FieldLabel({
  htmlFor,
  label,
  required,
  unit,
  prefix,
}: {
  htmlFor?: string;
  label: string;
  required?: boolean;
  unit?: string;
  prefix?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-xs text-gray-600 mb-1.5">
      {prefix && <span className="text-gray-600 mr-1">{prefix}</span>}
      {label}
      {unit && <span className="font-normal text-gray-600"> ({unit})</span>}
      {required && <span className="text-red-600"> *</span>}
    </label>
  );
}

export function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-4">
      <h3 className="bg-[#367CA4] text-white font-bold px-4 py-2 text-base">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-gray-600 mt-2">{description}</p>
      )}
    </div>
  );
}

export function NewSectionHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-start gap-2">
      <div className="w-8 h-8 flex justify-center items-center text-white bg-[#367CA4]">
        {number}
      </div>

      <div className="space-y-0.5">
        <p className="font-bold">{title}</p>
        {description && <p className="text-sm text-gray-600">{description}</p>}
      </div>
    </div>
  );
}

export function StateSelect(
  props: React.SelectHTMLAttributes<HTMLSelectElement>,
) {
  return (
    <select {...props} className={inputClass}>
      <option value="">Select a state…</option>
      {US_STATES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}

export function SubmitStatus({
  status,
  error,
}: {
  status: "idle" | "success" | "error";
  error?: string;
}) {
  if (status === "success")
    return (
      <div
        role="status"
        className="bg-green-100 border border-green-400 text-green-800 px-4 py-3"
      >
        Thank you! Your request has been submitted. Your regional sales rep will
        contact you shortly.
      </div>
    );
  if (status === "error")
    return (
      <div
        role="alert"
        className="bg-red-100 border border-red-400 text-red-800 px-4 py-3"
      >
        {error || "There was an error submitting your request."} Please try
        again or call us at (615) 771-0014.
      </div>
    );
  return null;
}

export function ConsentNote() {
  return (
    <p className="text-xs text-gray-600">
      By submitting this form, you consent to be contacted by Plastics
      Machinery, LLC regarding your inquiry.
      <br />
      Your information will not be shared with third parties.
    </p>
  );
}
