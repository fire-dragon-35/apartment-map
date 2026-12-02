-- Plus: a mark is now of a kind, `sallad` (handled, grey) or `sokt` (applied for, blue); one per user and listing,
-- so switching kind is an update. Existing marks were all Sålla. created_at is when the current kind was set, which
-- the Konto page counts per week. Safe to run twice (it may be pasted into the SQL editor before `db push`).
alter table listing_marks add column if not exists kind text not null default 'sallad' check (kind in ('sallad', 'sokt'));
drop policy if exists "own marks, changeable by paying users" on listing_marks;
create policy "own marks, changeable by paying users" on listing_marks for update
  using (user_id = auth.uid()) with check (user_id = auth.uid() and is_paying(auth.uid()));
grant update (kind, created_at) on listing_marks to authenticated;
