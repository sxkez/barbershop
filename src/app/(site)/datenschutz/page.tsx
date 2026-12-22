import type { Metadata } from "next";
import { getDb } from "@/lib/db";
import { OWNER } from "@/lib/legal";
import { getSettings } from "@/lib/settings";
import { LegalDraftNotice } from "@/components/site/LegalDraftNotice";

export const metadata: Metadata = { title: "Datenschutzerklärung", alternates: { canonical: "/datenschutz" } };

/*
 * Describes what this website actually processes. Keep it in step with the code:
 * new services, cookies, embeds or automatic deletion must be reflected here.
 */
export default async function DatenschutzPage() {
  const s = await getSettings(await getDb());
  const email = s.email ?? OWNER.email;
  const sections: [string, string[]][] = [
    [
      "1. Verantwortlicher",
      [`${s.name}, Inhaber ${OWNER.name}, ${s.street}, ${s.postalCode} ${s.city}, Telefon ${s.phone}, E-Mail ${email}.`],
    ],
    [
      "2. Terminbuchung",
      [
        "Wenn du online einen Termin buchst, verarbeiten wir deinen Namen, deine Telefonnummer, deine E-Mail-Adresse, die gewählte Leistung, Datum und Uhrzeit sowie deine freiwilligen Anmerkungen. Buchst du für dein Kind oder eine andere Person, speichern wir zusätzlich deren Namen; ein Vorname genügt. Buchst du telefonisch, tragen wir Name und Telefonnummer und auf Wunsch deine E-Mail-Adresse ein.",
        "Wir nutzen diese Angaben, um den Termin zu vereinbaren, durchzuführen und dich darüber zu informieren (Art. 6 Abs. 1 lit. b DSGVO). Ohne die Pflichtangaben ist eine Online-Buchung nicht möglich. Bitte trage in die Anmerkungen keine Gesundheitsdaten oder andere sensible Angaben ein.",
        "Änderungen an Terminen protokollieren wir, um Fehler und Missbrauch nachvollziehen zu können (Art. 6 Abs. 1 lit. f DSGVO).",
      ],
    ],
    [
      "3. E-Mails zum Termin",
      [
        "Bestätigungen, Änderungen und Stornierungen sowie den Link zur Stempelkarte schicken wir per E-Mail. Der Versand erfolgt über den Dienst Resend (Plus Five Five, Inc., USA). Dabei werden deine E-Mail-Adresse und der Inhalt der E-Mail übermittelt. Wir selbst speichern zusätzlich Empfänger, Betreff und Versandstatus. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Werbung verschicken wir darüber nicht.",
      ],
    ],
    [
      "4. Kundenclub (freiwillig)",
      [
        "Wenn du eine digitale Stempelkarte anlegst, speichern wir deinen Namen, deine E-Mail-Adresse und Telefonnummer, deinen Stempelstand, den Stempelverlauf und eingelöste Belohnungen. Die Teilnahme ist freiwillig und beruht auf deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie jederzeit für die Zukunft widerrufen und deine Karte löschen lassen; eine Nachricht an uns genügt.",
      ],
    ],
    [
      "5. Hosting und Datenbank",
      [
        "Die Website wird bei Vercel (Vercel Inc., USA) betrieben; die Seiten werden auf Servern in Dublin (Irland) erzeugt und über ein weltweites Servernetz ausgeliefert. Beim Aufruf verarbeitet Vercel technisch notwendige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Seite und Browsertyp, damit die Website sicher und zuverlässig funktioniert (Art. 6 Abs. 1 lit. f DSGVO).",
        "Termin-, Kunden- und Stempelkartendaten speichern wir in einer Datenbank bei Supabase (Supabase Pte. Ltd., Singapur).",
      ],
    ],
    [
      "6. Übermittlung in Länder außerhalb der EU",
      [
        "Vercel, Resend und Supabase haben ihren Sitz außerhalb der EU oder können von dort auf Daten zugreifen. Vercel und Resend sind nach dem EU-US Data Privacy Framework zertifiziert (Art. 45 DSGVO). Supabase stützt Übermittlungen nach Singapur und in die USA auf die Standardvertragsklauseln der EU-Kommission (Art. 46 DSGVO).",
      ],
    ],
    [
      "7. Schutz vor Missbrauch",
      [
        "Um Spam-Buchungen und Angriffe zu verhindern, begrenzen wir die Zahl der Anfragen. Dafür speichern wir einen nicht direkt lesbaren Prüfwert (Hash) deiner IP-Adresse und, beim Anfordern des Stempelkarten-Links, deiner E-Mail-Adresse. Einträge, die älter als 24 Stunden sind, werden laufend gelöscht (Art. 6 Abs. 1 lit. f DSGVO).",
      ],
    ],
    [
      "8. Cookies und externe Inhalte",
      [
        "Die öffentliche Website setzt keine Cookies und nutzt keine Analyse- oder Werbedienste. Schriftarten liegen auf unserem eigenen Server. Nur im Admin-Bereich für Mitarbeiter gibt es technisch notwendige Anmelde-Cookies.",
        "Links zu Google Maps oder anderen Seiten sind einfache Links. Erst wenn du darauf tippst, werden Daten an den jeweiligen Anbieter übertragen; dann gilt dessen Datenschutzerklärung.",
      ],
    ],
    [
      "9. Kontakt per Telefon oder E-Mail",
      [
        "Wenn du uns anrufst oder schreibst, verarbeiten wir deine Angaben, um dein Anliegen zu bearbeiten (Art. 6 Abs. 1 lit. b oder f DSGVO). Unser E-Mail-Postfach wird bei Google (Gmail) geführt.",
      ],
    ],
    [
      "10. Speicherdauer",
      [
        "Wir speichern deine Daten nur so lange, wie wir sie für den Termin, mögliche Rückfragen oder deine Stempelkarte brauchen. Danach löschen wir sie, soweit keine gesetzlichen Aufbewahrungspflichten bestehen. Du kannst die Löschung jederzeit früher verlangen.",
      ],
    ],
    [
      "11. Deine Rechte",
      [
        "Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 15–20 DSGVO). Eine Einwilligung kannst du jederzeit für die Zukunft widerrufen. Eine automatisierte Entscheidungsfindung oder Profilbildung findet nicht statt.",
        "Widerspruchsrecht: Soweit wir Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO verarbeiten, kannst du dem aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).",
        "Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren. Für uns zuständig ist das Bayerische Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach, www.lda.bayern.de.",
      ],
    ],
  ];
  return (
    <article className="container-page max-w-3xl pt-14 md:pt-20">
      <h1 className="display text-4xl">Datenschutz</h1>
      <LegalDraftNotice />
      <div className="mt-8 space-y-7 leading-relaxed text-fg/85">
        {sections.map(([h, paragraphs]) => (
          <section key={h}>
            <h2 className="text-lg font-bold text-fg">{h}</h2>
            {paragraphs.map((t) => (
              <p key={t} className="mt-2 break-words">
                {t}
              </p>
            ))}
          </section>
        ))}
        <p className="text-sm text-muted">Stand: Dezember 2026</p>
      </div>
    </article>
  );
}
