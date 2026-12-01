import { useEffect } from 'react';
import * as Location from 'expo-location';
import { useSetRecoilState } from 'recoil';
import { userLocationState } from '../atoms/locationAtom'; // นำเข้า atom ที่ใช้เก็บตำแหน่ง

export default function useGetUserLocation() {
  const setUserLocation = useSetRecoilState(userLocationState);

  useEffect(() => {
    (async () => {
      try {
        // ขออนุญาตการเข้าถึงตำแหน่ง
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.warn('Permission to access location was denied');
          return;
        }

        // ดึงตำแหน่งปัจจุบัน
        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;
        setUserLocation({ latitude, longitude });
      } catch (error) {
        console.error('Failed to get location:', error);
      }
    })();
  }, []); // จะทำงานเพียงครั้งเดียวเมื่อคอมโพเนนต์โหลด
}
