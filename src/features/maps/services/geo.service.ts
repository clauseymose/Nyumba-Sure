/**
 * Haversine distance between two coordinates in kilometers.
 */
export function distanceKm(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes a bounding box around a center point for a given radius.
 * Used to pre-filter rows in SQL before precise Haversine filtering in app code —
 * keeps the DB query using indexed lat/lon range scans instead of scanning every row.
 */
export function boundingBoxForRadius(lat: number, lon: number, radiusKm: number) {
  const latDelta = radiusKm / 110.574; // ~111km per degree latitude
  const lonDelta = radiusKm / (111.320 * Math.cos(toRad(lat)));

  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLon: lon - lonDelta,
    maxLon: lon + lonDelta,
  };
}