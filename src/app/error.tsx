"use client";

import { useEffect } from "react";
import { telHref } from "@/lib/format";

// The settings come from the database, which may be exactly what is down — so the number is fixed here.
const PHONE = "+49 179 6938275";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="container-page flex min-h-dvh max-w-xl flex-col items-center justify-center py-16 text-center">
      <p className="eyebrow">HANI Barbershop</p>
      <h1 className="display mt-3 text-3xl">Da ist etwas schiefgelaufen</h1>
      <p className="mt-4 text-muted">
        Die Seite konnte gerade nicht geladen werden. Bitte versuche es gleich noch einmal oder ruf uns an:{" "}
        <a href={telHref(PHONE)} className="text-fg underline">
          {PHONE}
        </a>
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="btn btn-primary" onClick={() => retry()}>
          Erneut versuchen
        </button>
        {/* full page load on purpose: also recovers when the app itself is broken */}
        <a href="/" className="btn btn-ghost">
          Zur Startseite
        </a>
      </div>
    </main>
  );
}
