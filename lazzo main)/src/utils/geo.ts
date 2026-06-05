/**
 * Calculates the distance between two coordinates in kilometers using the Haversine formula.
 */
export function getDistanceInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; // Distance in km
}

/**
 * Format distance in a user-friendly way (e.g., "350 m" or "1.2 km")
 */
export function formatDistance(distanceInKm: number): string {
  if (distanceInKm < 1) {
    const meters = Math.round(distanceInKm * 1000);
    return `${meters < 10 ? 10 : meters} m`;
  }
  return `${distanceInKm.toFixed(1)} km`;
}

/**
 * Returns formatted location text (e.g., "📍 350 m" or "📍 1.2 km")
 */
export function getFormattedDistanceString(lat1: number, lon1: number, lat2: number, lon2: number): string {
  const dist = getDistanceInKm(lat1, lon1, lat2, lon2);
  return `📍 ${formatDistance(dist)}`;
}
