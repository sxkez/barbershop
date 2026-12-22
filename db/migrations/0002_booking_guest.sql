-- Appointments booked on behalf of someone else (a child, a friend, …).
-- The contact_* columns stay with the person who books; both columns are
-- null when the booker is the one coming in.
alter table bookings
  add column guest_type text check (guest_type in ('child', 'other')),
  add column guest_name text,
  add constraint bookings_guest_complete check (
    (guest_type is null) = (guest_name is null)
    and (guest_name is null or length(trim(guest_name)) > 0)
  );
