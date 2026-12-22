import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/types";
import { cancelBookingByToken, createBooking, getDaySlots, rescheduleBookingByToken } from "@/lib/booking/service";
import { listServices, moveItem } from "@/lib/catalog";
import { isPhone, isUuid } from "@/lib/format";
import { ensureAccount, findOrCreateCustomer, searchAccounts } from "@/lib/loyalty/service";
import { bookingMonths, getSettings } from "@/lib/settings";
import { bookingRequestSchema } from "@/lib/validation";
import { NOW, bookingInput, freshDb, serviceId } from "./helpers";

let db: Db;
beforeAll(async () => {
  db = await freshDb();
});
afterAll(async () => db.close());

describe("input checks", () => {
  it("phone numbers need at least six digits", () => {
    for (const ok of ["0179 1234567", "+49 (0)9951/123456", "110 110"]) expect(isPhone(ok), ok).toBe(true);
    for (const bad of ["------", "((((((", "+ 12-34", "abc123456", ""]) expect(isPhone(bad), bad).toBe(false);
  });

  it("36 dashes are not an id", () => {
    expect(isUuid("-".repeat(36))).toBe(false);
    expect(isUuid(randomUUID())).toBe(true);
  });

  it("removes control characters the database cannot store, keeps line breaks", () => {
    const v = bookingRequestSchema.parse({
      serviceId: randomUUID(), date: "2027-01-04", time: "10:00", fullName: "Te\u0000st Name", phone: "0179 1234567",
      email: "a@example.com", notes: "eins\nzwei\u0007", privacy: true, idempotencyKey: randomUUID(), startedAt: 1,
    });
    expect(v.fullName).toBe("Test Name");
    expect(v.notes).toBe("eins\nzwei");
  });
});

describe("booking changes", () => {
  it("rescheduling uses the service's current duration for both the end and the displayed duration", async () => {
    const id = await serviceId(db, "haarschnitt");
    const { manageToken } = await createBooking(db, bookingInput(id, "2027-01-04", "10:00"), { now: NOW });
    await db.query("update services set duration_minutes = 60 where id = $1", [id]);
    const moved = await rescheduleBookingByToken(db, manageToken!, "2027-01-05", "10:00", NOW);
    expect(moved.durationMinutes).toBe(60);
    expect(moved.endsAt.getTime() - moved.startsAt.getTime()).toBe(60 * 60_000);
    const { slots } = await getDaySlots(db, { serviceId: id, date: "2027-01-05", now: NOW });
    expect(slots.map((s) => s.time)).not.toContain("10:30");
  });

  it("cancelling twice says it is already cancelled, not that it is too late", async () => {
    const id = await serviceId(db, "bart-rasieren");
    const { manageToken } = await createBooking(db, bookingInput(id, "2027-01-04", "15:00"), { now: NOW });
    await cancelBookingByToken(db, manageToken!, NOW);
    await expect(cancelBookingByToken(db, manageToken!, NOW)).rejects.toMatchObject({ code: "INVALID_STATE", message: /bereits storniert/ });
  });

  it("calendar range runs from the first bookable month to the advance limit", async () => {
    const { scheduling } = await getSettings(db);
    const now = new Date("2026-12-22T12:00:00Z");
    expect(bookingMonths(scheduling, now)).toEqual({ first: "2027-01", last: "2027-03" });
    expect(bookingMonths({ ...scheduling, maxAdvanceDays: 1 }, now)).toEqual({ first: "2027-01", last: "2027-01" });
  });
});

describe("admin lists", () => {
  it("moving an entry swaps it with its visible neighbour in the same category", async () => {
    // created last → highest sort_order, although it is shown in the middle of the list
    await db.query(
      `insert into services (slug, name, category_id, duration_minutes, sort_order)
       values ('neu', 'Neu', (select id from service_categories where slug = 'haare'), 30, 9999)`,
    );
    const names = async () => (await listServices(db)).filter((s) => s.categorySlug === "haare").map((s) => s.name);
    const all = async () => (await listServices(db)).map((s) => s.name);
    const id = await serviceId(db, "neu");
    const before = await names();
    await moveItem(db, "services", id, "up");
    expect((await names()).indexOf("Neu")).toBe(before.length - 2);
    const top = await serviceId(db, "haarschnitt");
    const list = await all();
    await moveItem(db, "services", top, "up");
    expect(await all()).toEqual(list);
  });

  it("finds a club member however the phone number is typed", async () => {
    const c = await findOrCreateCustomer(db, { fullName: "Such Kunde", email: "such@example.test", phone: "0179 555 6667" });
    await ensureAccount(db, c, { type: "admin" });
    for (const q of ["01795556667", "+49179 5556667", "0049 179/5556667", "5556667", "0179 555 6667"]) {
      expect((await searchAccounts(db, q)).map((a) => a.fullName), q).toEqual(["Such Kunde"]);
    }
    expect(await searchAccounts(db, "0179 9999999")).toHaveLength(0);
    expect(await searchAccounts(db, "----")).toHaveLength(0);
  });
});
