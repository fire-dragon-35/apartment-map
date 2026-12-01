import { metresBetween, type LatLon } from './place.ts';

/**
 * The areas that get their own page (`/stockholm/<slug>`): districts of Stockholm and the neighbouring
 * municipalities. A listing belongs to the nearest area centre within that area's radius, so areas never overlap
 * and a listing far from all of them belongs to none. The listings' own `area` text is not used: it is often the
 * postal town ("Stockholm") and differs between sites.
 */
export interface Area { slug: string; name: string; /** "på Södermalm", "i Solna" */ in: string; centre: LatLon; radiusKm: number }

const a = (slug: string, name: string, prep: 'på' | 'i', lat: number, lon: number, radiusKm: number): Area =>
  ({ slug, name, in: `${prep} ${name}`, centre: { lat, lon }, radiusKm });

export const AREAS: Area[] = [
  a('sodermalm', 'Södermalm', 'på', 59.315, 18.071, 1.6),
  a('kungsholmen', 'Kungsholmen', 'på', 59.332, 18.03, 1.4),
  a('vasastan', 'Vasastan', 'i', 59.345, 18.045, 1.2),
  a('ostermalm', 'Östermalm', 'på', 59.34, 18.088, 1.5),
  a('norrmalm', 'Norrmalm', 'på', 59.334, 18.06, 0.9),
  a('hammarby-sjostad', 'Hammarby sjöstad', 'i', 59.303, 18.104, 1.2),
  a('hagersten-liljeholmen', 'Hägersten-Liljeholmen', 'i', 59.302, 17.995, 2.5),
  a('enskede-arsta', 'Enskede-Årsta', 'i', 59.29, 18.07, 2.2),
  a('bandhagen', 'Bandhagen och Högdalen', 'i', 59.265, 18.048, 2),
  a('alvsjo', 'Älvsjö', 'i', 59.279, 18.011, 2),
  a('farsta', 'Farsta', 'i', 59.243, 18.093, 3),
  a('skarpnack', 'Skarpnäck', 'i', 59.267, 18.133, 2.5),
  a('skarholmen', 'Skärholmen', 'i', 59.277, 17.907, 3),
  a('bromma', 'Bromma', 'i', 59.338, 17.94, 3.5),
  a('kista', 'Kista', 'i', 59.403, 17.944, 2),
  a('spanga-tensta', 'Spånga-Tensta', 'i', 59.39, 17.9, 2.5),
  a('hasselby-vallingby', 'Hässelby-Vällingby', 'i', 59.365, 17.86, 3.5),
  a('solna', 'Solna', 'i', 59.36, 18.0, 3),
  a('sundbyberg', 'Sundbyberg', 'i', 59.361, 17.971, 2),
  a('nacka', 'Nacka', 'i', 59.31, 18.164, 4),
  a('lidingo', 'Lidingö', 'på', 59.367, 18.15, 4),
  a('huddinge', 'Huddinge', 'i', 59.237, 17.982, 5),
  a('jarfalla', 'Järfälla', 'i', 59.423, 17.835, 4),
  a('sollentuna', 'Sollentuna', 'i', 59.428, 17.951, 4),
  a('taby', 'Täby', 'i', 59.444, 18.069, 4),
];

/** The area a point belongs to, or null. */
export function areaOf(p: LatLon): Area | null {
  let best: Area | null = null, bestM = Infinity;
  for (const area of AREAS) {
    const m = metresBetween(p, area.centre);
    if (m <= area.radiusKm * 1000 && m < bestM) { best = area; bestM = m; }
  }
  return best;
}
