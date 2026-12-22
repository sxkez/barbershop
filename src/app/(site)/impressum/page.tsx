import type { Metadata } from "next";
import { getDb } from "@/lib/db";
import { OWNER } from "@/lib/legal";
import { getSettings } from "@/lib/settings";
import { LegalDraftNotice } from "@/components/site/LegalDraftNotice";

export const metadata: Metadata = { title: "Impressum", robots: { index: true, follow: true }, alternates: { canonical: "/impressum" } };

export default async function ImpressumPage() {
  const s = await getSettings(await getDb());
  const email = s.email ?? OWNER.email;
  return (
    <article className="container-page max-w-3xl pt-14 md:pt-20">
      <h1 className="display text-4xl">Impressum</h1>
      <LegalDraftNotice />
      <div className="mt-8 space-y-6 leading-relaxed text-fg/85">
        <section>
          <h2 className="text-lg font-bold text-fg">Angaben gemäß § 5 DDG</h2>
          <p className="mt-2">
            {s.name}
            <br />
            Inhaber: {OWNER.name}
            <br />
            {s.street}
            <br />
            {s.postalCode} {s.city}
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-fg">Kontakt</h2>
          <p className="mt-2">
            Telefon:{" "}
            <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="text-blue-soft hover:underline">
              {s.phone}
            </a>
            <br />
            E-Mail:{" "}
            <a href={`mailto:${email}`} className="break-all text-blue-soft hover:underline">
              {email}
            </a>
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-fg">Berufsrechtliche Angaben</h2>
          <p className="mt-2">
            Berufsbezeichnung: {OWNER.title}
            <br />
            Zuständige Kammer: {OWNER.chamber}
          </p>
        </section>
      </div>
    </article>
  );
}
