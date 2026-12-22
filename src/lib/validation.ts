import { z } from "zod";
import { isPhone } from "@/lib/format";
import { isLocalDate, isLocalTime } from "@/lib/time";

export const localDate = z.string().refine(isLocalDate, "Ungültiges Datum");
export const localTime = z.string().refine(isLocalTime, "Ungültige Uhrzeit");

/** Control characters cannot be stored in Postgres (NUL) and are never intended. Line breaks stay. */
const clean = z.string().transform((v) => v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim());

export const customerFields = {
  fullName: clean.pipe(z.string().min(2, "Bitte gib deinen Namen an.").max(80, "Der Name ist zu lang.")),
  phone: z.string().trim().refine(isPhone, "Bitte gib eine gültige Telefonnummer an."),
  email: z.string().trim().toLowerCase().pipe(z.email("Bitte gib eine gültige E-Mail-Adresse an.")).pipe(z.string().max(160)),
};

/** Who the appointment is for. "self" = the person who books. */
export const guestFields = {
  bookingFor: z.enum(["self", "child", "other"]).optional().default("self"),
  guestName: clean.pipe(z.string().max(80, "Der Name ist zu lang.")).optional().default(""),
};

type GuestInput = { bookingFor: "self" | "child" | "other"; guestName: string };

export function guestNameMissing(v: GuestInput) {
  return v.bookingFor !== "self" && v.guestName.trim().length < 2;
}

export const GUEST_NAME_ERROR = "Bitte gib an, für wen der Termin ist.";

/** Maps form input to the stored guest; a leftover name is ignored for "self". */
export function toGuest(v: GuestInput) {
  return v.bookingFor === "self" ? null : { type: v.bookingFor, name: v.guestName.trim() };
}

export const bookingRequestSchema = z.object({
  serviceId: z.uuid(),
  date: localDate,
  time: localTime,
  ...customerFields,
  ...guestFields,
  notes: clean.pipe(z.string().max(500, "Maximal 500 Zeichen.")).optional().default(""),
  privacy: z.literal(true, { error: "Bitte bestätige die Datenschutzhinweise." }),
  joinLoyalty: z.boolean().optional().default(false),
  idempotencyKey: z.uuid(),
  // Spam protection
  website: z.string().max(0).optional().default(""), // honeypot — must stay empty
  startedAt: z.number().int().positive(),
}).refine((v) => !guestNameMissing(v), { path: ["guestName"], error: GUEST_NAME_ERROR });

export type BookingRequest = z.infer<typeof bookingRequestSchema>;

export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
