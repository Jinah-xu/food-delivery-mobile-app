import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRecoilState, useRecoilValue, useResetRecoilState } from 'recoil';
import { etaSecondsState, confirmedOrderState, orderInProgressState } from '../atoms/orderState';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { getDatabase, ref, get, push } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { userLocationState } from '../atoms/locationAtom';

const fallbackImage = { uri: 'https://placehold.co/70x70?text=Food' };

type OrderStatusRouteProp = RouteProp<RootStackParamList, 'OrderStatus'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function OrderStatusScreen() {
  const eta = useRecoilValue(etaSecondsState);
  const [confirmedOrder, setConfirmedOrder] = useRecoilState(confirmedOrderState);
  const [orderInProgress, setOrderInProgress] = useRecoilState(orderInProgressState);
  const [secondsLeft, setSecondsLeft] = useState(eta);
  const userLocation = useRecoilValue(userLocationState);
  const resetEta = useResetRecoilState(etaSecondsState);
  const route = useRoute<OrderStatusRouteProp>();
  const { showAlert } = route.params || {};
  const navigation = useNavigation<NavigationProp>();
  const hasNavigatedRef = useRef(false);

  // การแจ้งเตือนเมื่อคำสั่งซื้อยืนยัน
  useEffect(() => {
    if (showAlert) {
      Alert.alert('Order Confirmed!', 'Your order has been sent to the shop successfully!', [
        { text: 'OK' },
      ]);
      navigation.setParams({ showAlert: false });
    }
  }, [showAlert]);

  // นับเวลาถอยหลัง
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // ฟังก์ชันบันทึกข้อมูลการสั่งซื้อไปยัง Firebase
  const saveOrderToFirebase = () => {
    const db = getDatabase();
    const auth = getAuth();
    const orderRef = ref(db, `orderHistory/${auth.currentUser?.uid}`);
    const orderData = {
      items: confirmedOrder.items,
      totalPrice: confirmedOrder.items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0),
      time: new Date().toLocaleString(),
      restaurantName: confirmedOrder.restaurantName,
      status: 'completed',
    };

    push(orderRef, orderData)
      .then(() => {
        setConfirmedOrder({ restaurantId: '', restaurantName: '', items: [] });
        setOrderInProgress(false);
        resetEta();
        // เพิ่มการนำทางหลังการบันทึกข้อมูล
        setTimeout(() => {
          navigation.navigate('MainTabs');
        }, 2000); // รอ 2 วินาทีก่อนเปลี่ยนหน้า
      })
      .catch((error) => {
        Alert.alert('Error', 'Unable to save order history.');
        console.error(error);
      });
  };

  // เมื่อครบเวลา ไปที่หน้าหลัก
  useEffect(() => {
    if (secondsLeft === 0 && !hasNavigatedRef.current) {
      hasNavigatedRef.current = true;

      const timeout = setTimeout(() => {
        saveOrderToFirebase();  // เรียกใช้ฟังก์ชันเพื่อบันทึกข้อมูลการสั่งซื้อ
      }, 5000);

      return () => clearTimeout(timeout);
    }
  }, [secondsLeft]);

  // คำนวณเวลาในรูปแบบ hh:mm
  const formatTime = (sec: number) => {
    const min = Math.floor(sec / 60);
    const hour = Math.floor(min / 60);
    const minutes = min % 60;
    const seconds = sec % 60;
    return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemLeft}>
        <Text style={styles.qty}>x{item.quantity}</Text>
        <View>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.restaurant}>{confirmedOrder.restaurantName}</Text>
        </View>
      </View>
      <Image
        source={item.image || fallbackImage}
        style={styles.image}
      />
    </View>
  );

  if (secondsLeft === 0) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <MaterialIcons name="check-circle" size={64} color="#4CAF50" />
        <Text style={styles.doneText}>ORDER DELIVERY COMPLETED</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.logoCenter}>HUNGGO</Text>
      </View>

      <View style={styles.timerBox}>
        <Text style={styles.label}>CURRENT TIME</Text>
        <Text style={styles.timer}>{formatTime(secondsLeft)}</Text>
        <Text style={styles.statusLabel}>STATUS:</Text>
        <Text style={styles.pending}>{secondsLeft === 0 ? 'Order Completed' : 'Pending Order...'}</Text>

        <FlatList
          data={confirmedOrder.items || []}  // Defaulting to empty array if items is undefined
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          style={{ marginTop: 20, width: '100%' }}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 20 }}
        />
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centerContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 80,
  },
  header: { height: 60, justifyContent: 'center', alignItems: 'center', position: 'relative', marginTop: 20 },
  backButton: { position: 'absolute', left: 20, top: 0, bottom: 0, justifyContent: 'center' },
  logoCenter: { fontSize: 20, fontWeight: 'bold', color: '#EA4335', position: 'absolute' },
  timerBox: { backgroundColor: '#f3f3f3', borderRadius: 24, margin: 20, padding: 24, alignItems: 'center' },
  label: { fontSize: 20, fontWeight: 'bold', marginBottom: 8, color: '#111' },
  timer: { fontSize: 48, fontWeight: 'bold', color: '#EA4335', marginBottom: 20 },
  statusLabel: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  pending: { fontSize: 16, color: '#f4b400', fontWeight: '600', marginTop: 2 },
  itemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12 },
  itemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  qty: { fontSize: 16, fontWeight: 'bold', marginRight: 12 },
  name: { fontSize: 16, fontWeight: 'bold' },
  restaurant: { fontSize: 14, color: '#777' },
  image: { width: 60, height: 60, borderRadius: 10, marginLeft: 12, backgroundColor: '#eee' },
  doneText: { marginTop: 20, fontSize: 18, color: '#4CAF50', fontWeight: 'bold' },
});
