"use client";

import { useState } from "react";

const MAX_EDGE = 1800;
const RESIZE_FROM = 1024 * 1024;
const MAX_BYTES = 4 * 1024 * 1024;

/** Scales large phone photos down in the browser. Returns the original when that is not possible or not smaller. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    // JPEG has no transparency; WebP keeps it (browsers without WebP encoding fall back to PNG).
    const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.88));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + "." + blob.type.split("/")[1], { type: blob.type });
  } catch {
    return file;
  }
}

export function ImageInput({ id = "image", name = "image" }: { id?: string; name?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        id={id}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="field"
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={async (e) => {
          const input = e.currentTarget;
          const file = input.files?.[0];
          setError(null);
          if (!file || file.size <= RESIZE_FROM) return;
          // Saving must wait, otherwise the huge original would be sent.
          const buttons = [...(input.form?.querySelectorAll<HTMLButtonElement>("button:not([type=button])") ?? [])];
          const lock = (on: boolean) => {
            buttons.forEach((b) => (b.disabled = on));
            setBusy(on);
          };
          lock(true);
          const small = await shrink(file);
          lock(false);
          if (input.files?.[0] !== file) return; // another file was chosen meanwhile
          if (small.size > MAX_BYTES) {
            input.value = "";
            setError("Das Bild ist zu groß (max. 4 MB). Bitte ein kleineres wählen.");
            return;
          }
          if (small !== file) {
            const dt = new DataTransfer();
            dt.items.add(small);
            input.files = dt.files;
          }
        }}
      />
      {busy && (
        <p role="status" className="mt-1.5 text-sm text-muted">
          Foto wird vorbereitet …
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm text-red">
          {error}
        </p>
      )}
    </>
  );
}
