-- Plus: the user's own note on a listing ("visning lör 14", "ringde, svar fredag"), shown only to them.
create table if not exists listing_notes (
  user_id    uuid   not null references auth.users on delete cascade,
  listing_id bigint not null references listings (id) on delete cascade,
  note       text   not null check (length(note) between 1 and 300),
  updated_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
alter table listing_notes enable row level security;
drop policy if exists "own notes" on listing_notes;
create policy "own notes" on listing_notes for select using (user_id = auth.uid());
drop policy if exists "own notes, removable" on listing_notes;
create policy "own notes, removable" on listing_notes for delete using (user_id = auth.uid());
drop policy if exists "new notes, paying users" on listing_notes;
create policy "new notes, paying users" on listing_notes for insert
  with check (user_id = auth.uid() and is_paying(auth.uid()));
drop policy if exists "own notes, changeable by paying users" on listing_notes;
create policy "own notes, changeable by paying users" on listing_notes for update
  using (user_id = auth.uid()) with check (user_id = auth.uid() and is_paying(auth.uid()));
grant select, insert, update, delete on listing_notes to authenticated;
