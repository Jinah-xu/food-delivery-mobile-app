import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { getAuth } from 'firebase/auth';
import { getDatabase, ref, onValue } from 'firebase/database';
import { Ionicons } from '@expo/vector-icons';  // นำเข้า Ionicons

export default function OrderHistoryScreen() {
  const [orderHistory, setOrderHistory] = useState<any[]>([]);

  useEffect(() => {
    const auth = getAuth();
    const db = getDatabase();
    const historyRef = ref(db, `orderHistory/${auth.currentUser?.uid}`);

    const unsubscribe = onValue(historyRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.values(data);
        setOrderHistory(parsed);
      } else {
        setOrderHistory([]);  // หากไม่มีข้อมูลจะตั้งค่าเป็น array เปล่า
      }
    });

    return () => unsubscribe();
  }, []);

  const renderOrder = ({ item }: { item: any }) => (
    <View style={styles.orderCard}>
      {/* Order Date */}
      <Text style={styles.orderTime}>Ordered at {item.time}</Text>

      {/* Order Items */}
      {item.items && Array.isArray(item.items) && item.items.length > 0 ? (
        item.items.map((food: any, index: number) => (
          // ตรวจสอบว่า item.name หรือ foodName ที่ต้องการแสดงจากแต่ละเมนูอาหาร
          <Text key={index} style={styles.foodItem}>{food.name || food.foodName || "Unnamed Item"}</Text> 
          /* ✅ ครอบด้วย String() และใช้ชื่อที่ถูกต้องจาก Object */
        ))
      ) : (
        <Text style={styles.foodItem}>No items available</Text>  // แสดงข้อความเมื่อไม่มีรายการอาหาร
      )}

      {/* Total Price */}
      <Text style={styles.totalPrice}>Total: {item.totalPrice} ฿</Text>

      {/* Checkmark Icon (Using Ionicons) */}
      <Ionicons name="checkmark-circle" size={24} color="#4CAF50" style={styles.checkmarkIcon} />
    </View>
  );

  return (
    <View style={styles.container}>
      {orderHistory.length === 0 ? (
        <Text style={styles.noHistoryText}>No orders yet.</Text>  // หากไม่มีประวัติการสั่งซื้อ
      ) : (
        <FlatList
          data={orderHistory}
          keyExtractor={(_, index) => index.toString()}  // การใช้ index เป็น key
          renderItem={renderOrder}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 20 },
  orderCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#ccc',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  orderTime: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  foodItem: { fontSize: 16, marginLeft: 10, marginTop: 4, color: '#555' },
  totalPrice: { fontSize: 18, fontWeight: 'bold', color: '#4CAF50', marginTop: 10 },
  checkmarkIcon: {
    width: 24,
    height: 24,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  noHistoryText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
    color: '#aaa',
  },
});
