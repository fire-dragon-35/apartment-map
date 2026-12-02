-- Plus: a third mark, `visning` (pink): the user has booked a viewing, with its time in viewing_at. Safe to run
-- twice (it may be pasted into the SQL editor before `db push`).
alter table listing_marks drop constraint if exists listing_marks_kind_check;
alter table listing_marks add constraint listing_marks_kind_check check (kind in ('sallad', 'sokt', 'visning'));
alter table listing_marks add column if not exists viewing_at timestamptz;
grant select, insert, update, delete on listing_marks to authenticated;
