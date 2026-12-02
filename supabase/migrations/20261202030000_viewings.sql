-- Plus: the viewing the user has booked with the landlord, kept with their note on the listing. A row now holds a
-- note, a viewing time or both. Safe to run twice (it may be pasted into the SQL editor before `db push`).
alter table listing_notes add column if not exists viewing_at timestamptz;
alter table listing_notes alter column note set default '';
alter table listing_notes drop constraint if exists listing_notes_note_check;
alter table listing_notes drop constraint if exists listing_notes_has_content;
alter table listing_notes add constraint listing_notes_has_content
  check (length(note) <= 300 and (length(note) > 0 or viewing_at is not null));
create index if not exists listing_notes_viewing on listing_notes (user_id, viewing_at) where viewing_at is not null;
