-- Phone bookings entered in the admin: callers do not have to give an e-mail.
-- Online bookings still require one (validated in the application).
alter table customers alter column email drop not null;
alter table bookings  alter column contact_email drop not null;
