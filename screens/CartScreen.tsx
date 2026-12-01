import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useRecoilState, useSetRecoilState, useRecoilValue } from 'recoil';
import { cartState } from '../atoms/cartAtom';
import {
  etaSecondsState,
  confirmedOrderState,
  orderInProgressState,
} from '../atoms/orderState';
import { userLocationState } from '../atoms/locationAtom';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { getDatabase, ref, push, get } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import OrderStatusFloating from '../components/OrderStatusFloating';
import menuImageMap from '../constants/menuImageMap';
import { calculateDistanceKm } from '../utils/location';
import * as Location from 'expo-location'; // นำเข้า Location API

export default function CartScreen() {
  const [cart, setCart] = useRecoilState(cartState);
  const setEtaSeconds = useSetRecoilState(etaSecondsState);
  const setConfirmedOrder = useSetRecoilState(confirmedOrderState);
  const setOrderInProgress = useSetRecoilState(orderInProgressState); // ✅ เพิ่ม
  const userLocation = useRecoilValue(userLocationState);
  const [currentLocation, setCurrentLocation] = useState<any>(null);  // สถานะตำแหน่งปัจจุบัน
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQuantity = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    // ขออนุญาตเข้าถึงตำแหน่ง
    const getLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location Permission', 'Permission to access location was denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation(location.coords);  // อัปเดตตำแหน่ง
    };

    getLocation();
  }, []);

  const handleConfirmOrder = async () => {
    if (cart.items.length === 0) {
      Alert.alert('Empty Cart', 'Please add some items before confirming your order.');
      return;
    }

    if (!currentLocation) {
      Alert.alert('Location Required', 'Cannot confirm order without your current location.');
      return;
    }

    const auth = getAuth();
    const db = getDatabase();

    try {
      const restaurantSnapshot = await get(ref(db, `restaurant/${cart.restaurantId}`));
      const restaurantData = restaurantSnapshot.val();

      if (!restaurantData?.location) {
        Alert.alert('Error', 'Restaurant location not found.');
        return;
      }

      const { latitude: restLat, longitude: restLon } = restaurantData.location;
      const distanceKm = calculateDistanceKm(
        currentLocation.latitude,
        currentLocation.longitude,
        restLat,
        restLon
      );

      const etaSeconds = Math.round((distanceKm / 50) * 3600); // 50 km/h → วินาที

      // Save order to Firebase
      const orderRef = ref(db, `orderHistory/${auth.currentUser?.uid}`);
      const orderData = {
        items: cart.items,
        totalPrice: total,
        time: new Date().toLocaleString(),
        restaurantName: cart.restaurantName,
        etaSeconds,
        status: 'in progress',
      };
      push(orderRef, orderData);

      setConfirmedOrder(cart);
      setCart({ restaurantId: '', restaurantName: '', items: [] });
      setEtaSeconds(etaSeconds);
      setOrderInProgress(true); // ✅ ตั้งค่าเพื่อบล็อกการสั่งซ้ำ

      navigation.navigate('OrderStatus', { showAlert: true });
    } catch (error) {
      Alert.alert('Error', 'Unable to confirm order. Please try again.');
      console.error(error);
    }
  };

  const handleAddMenu = () => {
    if (cart.restaurantId) {
      navigation.navigate('Menu', { restaurantId: cart.restaurantId });
    } else {
      Alert.alert('Error', 'No restaurant ID found in cart.');
    }
  };

  const handleRemoveItem = (itemId: string) => {
    const updatedItems = cart.items.filter((item) => item.id !== itemId);
    setCart({ ...cart, items: updatedItems });
  };

  const renderCartItem = ({ item }: { item: any }) => {
    const renderRightActions = () => (
      <TouchableOpacity style={styles.swipeDelete} onPress={() => handleRemoveItem(item.id)}>
        <Text style={styles.swipeDeleteText}>Delete</Text>
      </TouchableOpacity>
    );

    return (
      <Swipeable renderRightActions={renderRightActions}>
        <View style={styles.itemCard}>
          <Text style={styles.itemQty}>x{item.quantity}</Text>
          <Image
            source={item.image ?? menuImageMap[item.name] ?? { uri: 'https://placehold.co/60x60?text=Food' }}
            style={styles.itemImage}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemRestaurant}>{cart.restaurantName}</Text>
          </View>
          <Text style={styles.itemPrice}>฿{item.price * item.quantity}</Text>
        </View>
      </Swipeable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{cart.restaurantName}</Text>
      </View>
      <OrderStatusFloating />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Delivery Info</Text>
        <View style={styles.deliveryRow}>
          <Ionicons name="location-outline" size={16} />
          <Text style={styles.deliveryText}>
            {currentLocation ? `Lat: ${currentLocation.latitude}, Long: ${currentLocation.longitude}` : 'Fetching location...'}
          </Text>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Your Order</Text>
        <TouchableOpacity onPress={handleAddMenu}>
          <Text style={styles.addMenuText}>Add menu</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cart.items}
        keyExtractor={(item) => item.id}
        renderItem={renderCartItem}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }}
      />

      <View style={styles.bottomBar}>
        <View style={styles.qtyBox}>
          <Text style={styles.qtyText}>{totalQuantity}</Text>
        </View>
        <TouchableOpacity style={styles.orderButton} onPress={handleConfirmOrder}>
          <Text style={styles.orderText}>Order Now</Text>
        </TouchableOpacity>
        <Text style={styles.totalText}>฿{total}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // สไตล์ของหน้าจอ
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  section: {
    paddingHorizontal: 20,
  },
  sectionRow: {
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  deliveryRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  deliveryText: {
    fontSize: 14,
    color: '#444',
  },
  addMenuText: {
    color: 'green',
    fontWeight: '600',
  },
  itemCard: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: '#eee',
  },
  itemQty: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemRestaurant: {
    fontSize: 14,
    color: '#888',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyBox: {
    backgroundColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  qtyText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  orderButton: {
    flex: 1,
    marginHorizontal: 10,
    backgroundColor: '#EA4335',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  orderText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  totalText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  swipeDelete: {
    backgroundColor: '#FF3D00',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
  },
  swipeDeleteText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
