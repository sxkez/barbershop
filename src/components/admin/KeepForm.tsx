"use client";

import { useEffect, useRef, type ComponentProps } from "react";

type Values = Record<string, (string | boolean)[]>;
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Lives only in this tab's memory: what was last submitted, per form. */
const submitted = new Map<string, Values>();

const isCheck = (c: Control) => c instanceof HTMLInputElement && (c.type === "checkbox" || c.type === "radio");
const controls = (f: HTMLFormElement) =>
  ([...f.elements] as Control[]).filter((c) => c.name && "value" in c && !["hidden", "file", "submit", "button", "password"].includes(c.type));

/**
 * A server-action form that keeps what was typed when the server answers with an
 * error (the actions redirect back with ?error=…, which would empty the form).
 */
export function KeepForm({ error, onSubmit, ...props }: ComponentProps<"form"> & { error?: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const key = () => `${location.pathname}#${props.id ?? ""}`;

  // Runs after every render on purpose: the same error can come back twice in a row.
  useEffect(() => {
    const values = submitted.get(key());
    submitted.delete(key());
    if (!error || !values || !ref.current) return;
    const seen: Record<string, number> = {};
    for (const c of controls(ref.current)) {
      const v = values[c.name]?.[(seen[c.name] = (seen[c.name] ?? -1) + 1)];
      if (v === undefined) continue;
      if (isCheck(c)) (c as HTMLInputElement).checked = v as boolean;
      else c.value = v as string;
    }
  });

  return (
    <form
      ref={ref}
      {...props}
      onSubmit={(e) => {
        const values: Values = {};
        for (const c of controls(e.currentTarget)) (values[c.name] ??= []).push(isCheck(c) ? (c as HTMLInputElement).checked : c.value);
        submitted.set(key(), values);
        onSubmit?.(e);
      }}
    />
  );
}
