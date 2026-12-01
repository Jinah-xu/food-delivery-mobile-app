// atoms/orderService.ts
const EARTH_RADIUS_KM = 6371;

// Calculate straight-line distance using Haversine formula
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRadians = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

// Estimate delivery time in seconds assuming 50 km/h
export function estimateEtaInSeconds(distanceKm: number): number {
  const speedKmh = 50;
  const hours = distanceKm / speedKmh;
  return Math.round(hours * 3600); // convert to seconds
}
