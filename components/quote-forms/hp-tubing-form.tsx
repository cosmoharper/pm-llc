"use client";

import type React from "react";
import { useMemo, useRef, useState } from "react";
import { Paperclip, Plus, Trash2, X } from "lucide-react";
import { MAX_UPLOAD_BYTES } from "@/lib/quote-forms/types";
import { compressImage } from "./compress-image";
import { useBotGuard } from "@/components/bot-guard";
import {
  HP_CATEGORIES,
  HP_MATERIALS,
  HP_SIZES,
  TUBE_STICK_FEET,
  findPart,
  partsFor,
  sticksForLength,
  tubePart,
  type HpCategoryId,
  type HpPart,
  type HpMaterial,
  type HpSize,
} from "@/lib/quote-forms/hp-parts";
import {
  ConsentNote,
  FieldLabel,
  NewSectionHeading,
  StateSelect,
  SubmitStatus,
  inputClass,
} from "./form-controls";

type Line = { key: number; part: string; qty: string };
type Block = {
  key: number;
  size: HpSize | "";
  material: HpMaterial | "";
  length: string;
  lines: Partial<Record<HpCategoryId, Line[]>>;
};

let nextKey = 1;
const newBlock = (): Block => ({
  key: nextKey++,
  size: "",
  material: "",
  length: "",
  lines: {},
});
const emptyContact = {
  company: "",
  name: "",
  email: "",
  phone: "",
  streetAddress: "",
  state: "",
};

const GROUPS = [
  "Tubing & Bends",
  "Methods of Joining",
  "Auxiliary Pieces",
] as const;

/** Plain options, or <optgroup>s when parts carry a subgroup (e.g. the combined bends & elbows list). */
function renderOptions(options: HpPart[]) {
  const opt = (p: HpPart) => (
    <option key={p.part} value={p.part}>
      {p.description}
    </option>
  );
  if (!options.some((p) => p.subgroup)) return options.map(opt);
  const groups = new Map<string, HpPart[]>();
  for (const p of options) {
    const g = p.subgroup ?? "Other";
    groups.set(g, [...(groups.get(g) ?? []), p]);
  }
  return [...groups].map(([label, parts]) => (
    <optgroup key={label} label={label}>
      {parts.map(opt)}
    </optgroup>
  ));
}

export function HpTubingForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [contact, setContact] = useState(emptyContact);
  const [blocks, setBlocks] = useState<Block[]>(() => [newBlock()]);
  const [special, setSpecial] = useState("");
  const [sketches, setSketches] = useState<File[]>([]);
  const [sketchError, setSketchError] = useState<string>();
  const sketchInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [error, setError] = useState<string>();
  const guard = useBotGuard();

  const updateBlock = (key: number, fn: (b: Block) => Block) =>
    setBlocks((bs) => bs.map((b) => (b.key === key ? fn(b) : b)));

  const updateLines = (
    blockKey: number,
    cat: HpCategoryId,
    fn: (lines: Line[]) => Line[],
  ) =>
    updateBlock(blockKey, (b) => {
      const current = b.lines[cat] ?? [{ key: 0, part: "", qty: "" }];
      return { ...b, lines: { ...b.lines, [cat]: fn(current) } };
    });

  const addBlock = () => setBlocks((bs) => [...bs, newBlock()]);
  const removeBlock = (key: number) =>
    setBlocks((bs) => (bs.length > 1 ? bs.filter((b) => b.key !== key) : bs));

  /** What the customer is about to request, by description (they never see part numbers). */
  const summary = useMemo(
    () =>
      blocks
        .filter((b) => b.size && b.material)
        .map((b, i) => {
          const size = b.size as HpSize;
          const items: { description: string; qty: number }[] = [];
          const sticks = sticksForLength(Number(b.length));
          const tube = tubePart(size, b.material as HpMaterial);
          if (tube && sticks)
            items.push({ description: tube.description, qty: sticks });
          for (const lines of Object.values(b.lines)) {
            for (const l of lines ?? []) {
              const p = l.part && findPart(size, l.part);
              const q = Math.floor(Number(l.qty));
              if (p && q > 0)
                items.push({ description: p.description, qty: q });
            }
          }
          return { label: `System ${i + 1}: ${size}" OD ${b.material}`, items };
        }),
    [blocks],
  );

  const MAX_SKETCHES = 3;
  const addSketches = async (list: FileList | null) => {
    setSketchError(undefined);
    if (!list?.length) return;
    const incoming = await Promise.all([...list].map((f) => compressImage(f)));
    const next = [...sketches, ...incoming].slice(0, MAX_SKETCHES);
    if (sketches.length + incoming.length > MAX_SKETCHES)
      setSketchError(`Up to ${MAX_SKETCHES} files.`);
    if (next.reduce((n, f) => n + f.size, 0) > MAX_UPLOAD_BYTES) {
      setSketchError(
        "Files must total 4 MB or less — try a smaller photo, or email it to your sales rep.",
      );
      return;
    }
    setSketches(next);
    if (sketchInputRef.current) sketchInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("idle");
    setError(undefined);

    const ready = blocks.filter((b) => b.size && b.material);
    if (!ready.length) {
      setStatus("error");
      setError("Choose a tubing size and material.");
      return;
    }

    const payload = {
      contact,
      specialRequirements: special,
      blocks: ready.map((b) => ({
        size: b.size,
        material: b.material,
        totalLengthFt: Number(b.length) || 0,
        items: Object.values(b.lines)
          .flat()
          .filter((l): l is Line => !!l && !!l.part && Number(l.qty) > 0)
          .map((l) => ({ part: l.part, qty: Math.floor(Number(l.qty)) })),
      })),
    };

    const body = new FormData();
    body.append("formId", "hp-tubing");
    body.append("payload", JSON.stringify(payload));
    for (const f of sketches) body.append("sketch", f);

    setIsSubmitting(true);
    let ok = false;
    try {
      body.append("bot", JSON.stringify(await guard.getProof()));
      const res = await fetch("/api/quote-form", { method: "POST", body });
      if (res.ok) {
        ok = true;
        setStatus("success");
        setContact(emptyContact);
        setBlocks([newBlock()]);
        setSpecial("");
        setSketches([]);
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

  const contactField = (
    name: keyof typeof emptyContact,
    label: string,
    type: string,
    required = true,
  ) => (
    <div>
      <FieldLabel htmlFor={`hp-${name}`} label={label} required={required} />
      <input
        id={`hp-${name}`}
        type={type}
        required={required}
        disabled={isSubmitting}
        value={contact[name]}
        onChange={(e) => setContact((c) => ({ ...c, [name]: e.target.value }))}
        className={inputClass}
      />
    </div>
  );

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="space-y-8 scroll-mt-24"
    >
      {/* Intro */}
      <section className="space-y-2">
        <SubmitStatus status={status} error={error} />
        <p className="text-[#1a1a1a]">
          Build your vacuum conveying order below. Pick each item by description
          and enter a quantity — add another system if you need a different
          tubing size or material (for example, stainless material lines and
          aluminum vacuum lines).
        </p>
        <p className="text-sm text-gray-600">
          <span className="text-red-600">*</span> Indicates required field
        </p>
      </section>

      {/* Step 1 - User Info */}
      <section className="space-y-4">
        <NewSectionHeading title="Your Information" number="1" />
        <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
          {contactField("company", "Company", "text")}
          {contactField("name", "Name", "text")}
          {contactField("email", "Email", "email")}
          {contactField("phone", "Phone Number", "tel")}
          {contactField("streetAddress", "Street Address", "text", false)}
          <div>
            <FieldLabel htmlFor="hp-state" label="State" required />
            <StateSelect
              id="hp-state"
              required
              disabled={isSubmitting}
              value={contact.state}
              onChange={(e) =>
                setContact((c) => ({ ...c, state: e.target.value }))
              }
            />
            <p className="text-xs text-gray-500 mt-1">
              Used to route your request to your regional sales rep.
            </p>
          </div>
        </div>
      </section>

      {/* Step 2 - Products */}
      <section className="space-y-4">
        <NewSectionHeading
          title="Build Your Order"
          description="Choose a size and material, then add only the fittings you need."
          number="2"
        />

        {blocks.map((block, bi) => {
          const size = block.size || undefined;
          const sticks = sticksForLength(Number(block.length));
          return (
            <section key={block.key} className="border-2 border-gray-200">
              <div className="flex items-center justify-between bg-[#367CA4] text-white px-4 py-2">
                <h3 className="font-bold">
                  Vacuum Conveying Tubing 2.0"–4.0"
                  {blocks.length > 1 ? ` — System ${bi + 1}` : ""}
                </h3>
              </div>

              <div className="p-4 space-y-6">
                <div
                  className="space-y-4"
                  // className="grid md:grid-cols-3 gap-x-6 gap-y-4"
                >
                  <fieldset>
                    <legend className="block text-xs text-gray-600 mb-1.5">
                      Tubing Material<span className="text-red-600"> *</span>
                    </legend>
                    <div className="flex gap-5 pt-2">
                      {HP_MATERIALS.map((m) => (
                        <label
                          key={m}
                          className="inline-flex items-center gap-2 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`hp-material-${block.key}`}
                            value={m}
                            required
                            disabled={isSubmitting}
                            checked={block.material === m}
                            onChange={() =>
                              updateBlock(block.key, (b) => ({
                                ...b,
                                material: m,
                              }))
                            }
                            className="accent-[#367CA4] w-4 h-4"
                          />
                          {m}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <FieldLabel
                      htmlFor={`hp-size-${block.key}`}
                      label="OD Tubing Size"
                      required
                    />
                    <select
                      id={`hp-size-${block.key}`}
                      required
                      disabled={isSubmitting}
                      value={block.size}
                      onChange={(e) =>
                        updateBlock(block.key, (b) => ({
                          ...b,
                          size: e.target.value as HpSize,
                          lines: {},
                        }))
                      }
                      className={inputClass}
                    >
                      <option value="">Choose…</option>
                      {HP_SIZES.map((s) => (
                        <option key={s} value={s}>
                          {s}"
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FieldLabel
                      htmlFor={`hp-length-${block.key}`}
                      label="Total Tubing Length"
                      unit="ft"
                      required
                    />
                    <input
                      id={`hp-length-${block.key}`}
                      type="number"
                      min={0}
                      step={TUBE_STICK_FEET}
                      inputMode="numeric"
                      disabled={isSubmitting}
                      value={block.length}
                      onChange={(e) =>
                        updateBlock(block.key, (b) => ({
                          ...b,
                          length: e.target.value,
                        }))
                      }
                      onBlur={() =>
                        updateBlock(block.key, (b) =>
                          Number(b.length) > 0
                            ? {
                                ...b,
                                length: String(
                                  sticksForLength(Number(b.length)) *
                                    TUBE_STICK_FEET,
                                ),
                              }
                            : b,
                        )
                      }
                      className={inputClass}
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Sold in 20 ft lengths.
                      {sticks > 0 &&
                        ` ${sticks} × 20 ft = ${sticks * TUBE_STICK_FEET} ft.`}
                    </p>
                  </div>
                </div>

                {!size ? (
                  <p className="text-sm italic">
                    Please choose a tubing size to see the available fittings.
                  </p>
                ) : (
                  GROUPS.map((group) => {
                    const cats = HP_CATEGORIES.filter(
                      (c) =>
                        c.group === group && partsFor(size, c.id).length > 0,
                    );
                    if (!cats.length) return null;
                    return (
                      <div key={group}>
                        <h4 className="font-bold text-[#1a1a1a] border-b-2 border-[#F9D85C] pb-1 mb-3">
                          {group}
                        </h4>
                        <div className="space-y-4">
                          {cats.map((cat) => {
                            const options = partsFor(size, cat.id);
                            const lines = block.lines[cat.id] ?? [
                              { key: 0, part: "", qty: "" },
                            ];
                            return (
                              // HERE
                              <div key={cat.id} className="space-y-1.5">
                                <p className="text-xs text-gray-600">
                                  {cat.label}
                                </p>

                                <div className="space-y-2">
                                  {lines.map((line, li) => (
                                    <div key={line.key} className="flex gap-2">
                                      <select
                                        aria-label={`${cat.label} item`}
                                        disabled={isSubmitting}
                                        value={line.part}
                                        onChange={(e) =>
                                          updateLines(block.key, cat.id, (ls) =>
                                            ls.map((l, i) =>
                                              i === li
                                                ? {
                                                    ...l,
                                                    part: e.target.value,
                                                    qty: e.target.value
                                                      ? "1"
                                                      : "",
                                                  }
                                                : l,
                                            ),
                                          )
                                        }
                                        className={`${inputClass} flex-1 min-w-0`}
                                      >
                                        <option value="">None</option>
                                        {renderOptions(options)}
                                      </select>
                                      <input
                                        aria-label={`${cat.label} quantity`}
                                        type="number"
                                        min={0}
                                        step={1}
                                        inputMode="numeric"
                                        placeholder="Qty"
                                        disabled={isSubmitting || !line.part}
                                        value={line.qty}
                                        onChange={(e) =>
                                          updateLines(block.key, cat.id, (ls) =>
                                            ls.map((l, i) =>
                                              i === li
                                                ? { ...l, qty: e.target.value }
                                                : l,
                                            ),
                                          )
                                        }
                                        className={`${inputClass.replace("w-full ", "")} w-24 shrink-0`}
                                      />
                                      {lines.length > 1 && (
                                        <button
                                          type="button"
                                          aria-label="Remove line"
                                          onClick={() =>
                                            updateLines(
                                              block.key,
                                              cat.id,
                                              (ls) =>
                                                ls.filter((_, i) => i !== li),
                                            )
                                          }
                                          className="px-2 text-gray-500 hover:text-red-600 cursor-pointer"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                </div>

                                {options.length > 1 && (
                                  <button
                                    aria-label={`Add another ${cat.label
                                      .toLowerCase()
                                      .replace(/\s*\(.*\)$/, "")}`}
                                    type="button"
                                    onClick={() =>
                                      updateLines(block.key, cat.id, (ls) => [
                                        ...ls,
                                        { key: nextKey++, part: "", qty: "" },
                                      ])
                                    }
                                    className="text-xs text-[#367CA4] hover:underline cursor-pointer "
                                  >
                                    + Add
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* HERE - tweak this button */}
              {blocks.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeBlock(block.key)}
                  className="w-full flex justify-center items-center gap-2 text-gray-600 px-5 py-2 transition-colors bg-gray-100 hover:bg-red-100 hover:text-red-600 cursor-pointer text-sm mt-4"
                >
                  <Trash2 className="w-4 h-4" /> Remove Item
                </button>
              )}
            </section>
          );
        })}

        <button
          type="button"
          onClick={addBlock}
          disabled={isSubmitting}
          className="flex justify-center items-center gap-2 w-full border border-dashed border-gray-300 text-gray-600 px-5 py-2 transition-colors bg-gray-100 hover:bg-gray-200 cursor-pointer text-sm"
        >
          <Plus className="w-4 h-4" /> Add another tubing size or material
        </button>
      </section>

      {/* Step 3 - Special Requirements */}
      <section className="space-y-4">
        <NewSectionHeading
          title="Anything Else?"
          description="Optional - special requirements, timing, etc. Attach a hand sketch or photo of your layout if you have one."
          number="3"
        />
        <textarea
          aria-label="Special requirements"
          rows={5}
          disabled={isSubmitting}
          value={special}
          onChange={(e) => setSpecial(e.target.value)}
          className={`${inputClass} resize-y`}
        />

        <div>
          <FieldLabel htmlFor="hp-sketch" label="Sketch or Layout (image or PDF)" />
          <input
            ref={sketchInputRef}
            id="hp-sketch"
            type="file"
            multiple
            accept="image/*,.pdf,.heic,.heif"
            disabled={isSubmitting || sketches.length >= MAX_SKETCHES}
            onChange={(e) => addSketches(e.target.files)}
            className="sr-only"
          />
          <label
            htmlFor="hp-sketch"
            className={`flex justify-center items-center gap-2 w-full border border-dashed border-gray-300 text-gray-600 px-5 py-3 transition-colors bg-gray-100 text-sm ${
              isSubmitting || sketches.length >= MAX_SKETCHES
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-gray-200 cursor-pointer"
            }`}
          >
            <Paperclip className="w-4 h-4" />
            {sketches.length ? "Add another file" : "Upload a photo or file of your sketch"}
          </label>
          <p className="text-xs text-gray-600 mt-1">
            Up to {MAX_SKETCHES} files, 4 MB total. Photos are resized automatically.
          </p>
          {sketchError && (
            <p role="alert" className="text-xs text-red-600 mt-1">
              {sketchError}
            </p>
          )}
          {sketches.length > 0 && (
            <ul className="mt-2 space-y-1">
              {sketches.map((f, i) => (
                <li
                  key={`${f.name}-${i}`}
                  className="flex items-center justify-between gap-3 border border-gray-200 px-3 py-2 text-sm"
                >
                  <span className="truncate">{f.name}</span>
                  <span className="flex items-center gap-3 shrink-0 text-gray-500">
                    {(f.size / 1024 / 1024).toFixed(1)} MB
                    <button
                      type="button"
                      aria-label={`Remove ${f.name}`}
                      disabled={isSubmitting}
                      onClick={() => {
                        setSketchError(undefined);
                        setSketches((s) => s.filter((_, j) => j !== i));
                      }}
                      className="hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Summary */}
      {summary.some((s) => s.items.length) && (
        <section className="bg-[#F9D85C]/30 border border-[#F9D85C] p-4">
          <h3 className="font-bold text-[#1a1a1a] mb-3">Review Your Request</h3>
          {summary.map(
            (s) =>
              s.items.length > 0 && (
                <div key={s.label} className="mb-3 last:mb-0">
                  <p className="text-sm font-semibold text-[#1a1a1a]">
                    {s.label}
                  </p>
                  <ul className="text-sm text-[#1a1a1a] mt-1 space-y-0.5">
                    {s.items.map((it, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="w-10 text-right font-semibold shrink-0">
                          {it.qty}×
                        </span>
                        <span>{it.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
          )}
        </section>
      )}

      {/* "Footer" */}
      <section className="space-y-4">
        {guard.fields}
        <ConsentNote />
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-black hover:bg-black/80 text-white px-5 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? "Submitting…" : "Submit Quote Request"}
        </button>
      </section>
    </form>
  );
}
