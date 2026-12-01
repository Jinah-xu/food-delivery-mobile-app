import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import OrderStatusFloating from '../components/OrderStatusFloating'; // ✅ Import มาใช้ด้านบน

export default function ConfirmOrderScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <OrderStatusFloating /> {/* ✅ ใช้แถบบนสุดตามระบบใหม่ */}

      <View style={styles.container}>
        <Text style={styles.title}>Order In Progress...</Text>
        <Text style={styles.subtitle}>Please wait while we deliver your order</Text>
      </View>
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, color: '#4CAF50' },
  subtitle: { fontSize: 18, color: '#777' },
});
