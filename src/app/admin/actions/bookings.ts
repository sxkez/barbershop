"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { adminReschedule, adminSetStatus, createBooking, getBookingById, type BookingStatus } from "@/lib/booking/service";
import { stampForCompletedBooking } from "@/lib/loyalty/service";
import { getSettings } from "@/lib/settings";
import { sendEmail } from "@/lib/email";
import { bookingCancelledEmail, bookingConfirmationEmail, bookingIcs, bookingRescheduledEmail } from "@/lib/email/templates";
import { GUEST_NAME_ERROR, customerFields, guestFields, guestNameMissing, toGuest, localDate, localTime } from "@/lib/validation";
import { todayLocal } from "@/lib/time";
import { bool, done, errMsg, str } from "./_helpers";

const MAIL_FAILED = " Achtung: Die E-Mail konnte nicht gesendet werden.";

const STATUSES: BookingStatus[] = ["confirmed", "cancelled", "completed", "no_show"];

export async function setBookingStatusAction(fd: FormData) {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  const status = str(fd, "status") as BookingStatus;
  const notify = bool(fd, "notify");
  const back = `/admin/termine/${id}`;
  if (!STATUSES.includes(status)) done(back, { error: "Ungültiger Status." });
  let msg: string;
  try {
    const db = await getDb();
    const b = await adminSetStatus(db, { bookingId: id, status, adminId: admin.userId, reason: str(fd, "reason") || undefined, now: new Date() });
    msg = "Status aktualisiert.";
    if (status === "completed") {
      const stamped = await stampForCompletedBooking(db, id, admin.userId);
      if (stamped && !stamped.duplicate) msg += " Stempel automatisch vergeben.";
    }
    if (status === "cancelled" && notify && b.contactEmail) {
      const sent = await sendEmail(db, { to: b.contactEmail, ...bookingCancelledEmail(b, await getSettings(db)), template: "booking_cancelled" });
      msg += sent.ok ? " Kunde per E-Mail informiert." : MAIL_FAILED;
    }
  } catch (err) {
    done(back, { error: errMsg(err) });
  }
  done(back, { ok: msg });
}

export async function rescheduleBookingAction(fd: FormData) {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  const back = `/admin/termine/${id}`;
  const parsed = z.object({ date: localDate, time: localTime }).safeParse({ date: str(fd, "date"), time: str(fd, "time") });
  if (!parsed.success) done(back, { error: "Bitte gültiges Datum und Uhrzeit angeben." });
  if (parsed.data!.date < todayLocal(new Date())) done(back, { error: "Das Datum liegt in der Vergangenheit." });
  let msg = "Termin verschoben.";
  try {
    const db = await getDb();
    const b = await adminReschedule(db, { bookingId: id, ...parsed.data!, adminId: admin.userId, now: new Date() });
    if (bool(fd, "notify") && b.contactEmail) {
      const sent = await sendEmail(db, { to: b.contactEmail, ...bookingRescheduledEmail(b, await getSettings(db), null), template: "booking_rescheduled" });
      if (!sent.ok) msg += MAIL_FAILED;
    }
  } catch (err) {
    done(back, { error: errMsg(err) });
  }
  done(back, { ok: msg });
}

export async function resendConfirmationAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const db = await getDb();
  const b = await getBookingById(db, id);
  if (!b) done("/admin/termine", { error: "Termin nicht gefunden." });
  if (!b!.contactEmail) done(`/admin/termine/${id}`, { error: "Für diesen Termin ist keine E-Mail-Adresse hinterlegt." });
  const settings = await getSettings(db);
  // The original manage link cannot be recovered (only its hash is stored), so the resent mail has no manage link.
  const r = await sendEmail(db, {
    to: b!.contactEmail!,
    ...bookingConfirmationEmail(b!, settings, null),
    template: "booking_confirmation_resend",
    attachments: [{ filename: "hani-termin.ics", content: bookingIcs(b!, settings), contentType: "text/calendar" }],
  });
  done(`/admin/termine/${id}`, r.ok ? { ok: "Bestätigung erneut gesendet." } : { error: "E-Mail konnte nicht gesendet werden." });
}

const manualSchema = z.object({
  serviceId: z.uuid({ error: "Bitte Leistung wählen." }),
  date: localDate,
  time: localTime,
  ...customerFields,
  email: z.union([z.literal("").transform(() => null), customerFields.email]),
  ...guestFields,
  notes: z.string().max(500).optional(),
}).refine((v) => !guestNameMissing(v), { path: ["guestName"], error: GUEST_NAME_ERROR });

export async function createManualBookingAction(fd: FormData) {
  const admin = await requireAdmin();
  const parsed = manualSchema.safeParse({
    serviceId: str(fd, "serviceId"),
    date: str(fd, "date"),
    time: str(fd, "time"),
    fullName: str(fd, "fullName"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    bookingFor: str(fd, "bookingFor") || undefined,
    guestName: str(fd, "guestName"),
    notes: str(fd, "notes"),
  });
  if (!parsed.success) done("/admin/termine/neu", { error: parsed.error.issues[0]?.message ?? "Bitte Eingaben prüfen." });
  const input = parsed.data!;
  if (input.bookingFor === "self" && input.guestName) {
    done("/admin/termine/neu", { error: "Du hast einen Namen für Kind/Person eingetragen. Bitte wähle dazu bei „Termin für“ Kind oder Andere Person." });
  }
  if (input.date < todayLocal(new Date())) done("/admin/termine/neu", { error: "Das Datum liegt in der Vergangenheit." });
  let id: string;
  let msg = "Termin angelegt.";
  try {
    const db = await getDb();
    const res = await createBooking(
      db,
      { ...input, guest: toGuest(input), idempotencyKey: str(fd, "idempotencyKey") || randomUUID() },
      { now: new Date(), source: "admin", actor: { type: "admin", id: admin.userId }, skipWindowChecks: true },
    );
    id = res.booking.id;
    if (res.created && bool(fd, "notify") && res.booking.contactEmail) {
      const settings = await getSettings(db);
      const manageUrl = res.manageToken ? `${(process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")}/termin/verwalten/${res.manageToken}` : null;
      const sent = await sendEmail(db, {
        to: res.booking.contactEmail,
        ...bookingConfirmationEmail(res.booking, settings, manageUrl),
        template: "booking_confirmation",
        attachments: [{ filename: "hani-termin.ics", content: bookingIcs(res.booking, settings), contentType: "text/calendar" }],
      });
      msg += sent.ok ? " Bestätigung per E-Mail gesendet." : MAIL_FAILED;
    }
  } catch (err) {
    done("/admin/termine/neu", { error: errMsg(err) });
  }
  done(`/admin/termine/${id}`, { ok: msg });
}
