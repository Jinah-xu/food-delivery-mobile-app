import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '../firebaseConfig';
import * as Location from 'expo-location'; // นำเข้า expo-location เพื่อดึงตำแหน่งผู้ใช้

export default function MapScreen() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    // ขออนุญาตเข้าถึงตำแหน่งของผู้ใช้
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Permission to access location was denied');
        return;
      }

      // ดึงตำแหน่งผู้ใช้
      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location.coords); // เก็บตำแหน่งของผู้ใช้
    })();

    // ดึงข้อมูลร้านอาหารจาก Firebase
    const db = getDatabase(app);
    const restaurantRef = ref(db, 'restaurant');
    
    const unsubscribe = onValue(restaurantRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.keys(data).map((key) => {
          const location = data[key].location || {};
          return {
            id: key,
            name: data[key].name,
            latitude: parseFloat(location.latitude),
            longitude: parseFloat(location.longitude),
          };
        });
        setRestaurants(parsed);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRegionChangeComplete = (region: any) => {
    // อัปเดตตำแหน่งผู้ใช้เมื่อแผนที่เสร็จสิ้นการเคลื่อนที่
    setUserLocation({
      latitude: region.latitude,
      longitude: region.longitude,
    });
  };

  if (loading || !userLocation) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#EA4335" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🔴 Logo HUNGGO ด้านบน */}
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>HUNGGO</Text>
      </View>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true} // แสดงตำแหน่งของผู้ใช้
        onRegionChangeComplete={handleRegionChangeComplete} // ติดตามตำแหน่งแบบเรียลไทม์เมื่อแผนที่เคลื่อนที่
      >
        <Marker
          coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
          title="Your Location"
        />
        {restaurants.map((r) => (
          <Marker
            key={r.id}
            coordinate={{ latitude: r.latitude, longitude: r.longitude }}
            title={r.name}
          />
        ))}
      </MapView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 10,
    backgroundColor: '#fff',
  },
  logo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#EA4335',
  },
  map: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
