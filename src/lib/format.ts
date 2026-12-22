const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 2, minimumFractionDigits: 0 });

export function formatPrice(cents: number): string {
  return eur.format(cents / 100);
}

/** Public price label: only published prices are shown. */
export function publicPrice(s: { priceCents: number | null; pricePublished: boolean }): string {
  return s.pricePublished && s.priceCents != null ? formatPrice(s.priceCents) : "Preis auf Anfrage";
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** At least 6 digits, optionally with +, spaces, brackets, slashes and dashes. */
export function isPhone(v: string) {
  const t = v.trim();
  return /^\+?[0-9 ()/\-]{6,24}$/.test(t) && t.replace(/\D/g, "").length >= 6;
}

export function isUuid(v: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}
