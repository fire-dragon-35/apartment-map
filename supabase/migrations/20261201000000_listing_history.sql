-- Every listing ever collected, removed ones too, with only the facts the area pages aggregate (no address, no link):
-- the build counts and compares them per area. A plain view runs as its owner, so it reads past the listings
-- policy that hides removed rows from anon; it exposes nothing that was not public in the ad.
create or replace view listing_history as
  select l.source, l.rent, l.m2, l.kpm, l.rooms, l.first_seen, l.removed_at, p.lat, p.lon
  from listings l
  join places p on p.id = l.place_id
  where l.same_as is null;

grant select on listing_history to anon, authenticated, service_role;
