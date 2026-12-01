// utils/location.ts

export function calculateDistanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // รัศมีของโลก (km)
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
  
  function toRad(value: number): number {
    return (value * Math.PI) / 180;
  }
  
  /**
   * คำนวณ ETA (เวลาโดยประมาณในการเดินทางจากร้านถึงผู้ใช้)
   * @param userLocation ตำแหน่งผู้ใช้
   * @param restaurantLocation ตำแหน่งร้านอาหาร
   * @param speed ความเร็วของไรเดอร์ (กม./ชม.) ค่าเริ่มต้น 50
   * @returns จำนวนวินาทีที่ต้องใช้
   */
  export function calculateETA(
    userLocation: { latitude: number; longitude: number },
    restaurantLocation: { latitude: number; longitude: number },
    speed: number = 50
  ): number {
    const distance = calculateDistanceKm(
      userLocation.latitude,
      userLocation.longitude,
      restaurantLocation.latitude,
      restaurantLocation.longitude
    );
    const hours = distance / speed;
    const seconds = Math.round(hours * 3600);
    return seconds;
  }
  