export const calculateETA = (userLoc: { latitude: number; longitude: number }, restLoc: { latitude: number; longitude: number }) => {
    const toRad = (value: number) => (value * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(restLoc.latitude - userLoc.latitude);
    const dLon = toRad(restLoc.longitude - userLoc.longitude);
    const lat1 = toRad(userLoc.latitude);
    const lat2 = toRad(restLoc.latitude);
  
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
  
    return Math.round((distance / 50) * 60); // 50 km/h → ETA in minutes
  };
  