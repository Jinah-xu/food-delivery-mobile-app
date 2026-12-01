import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useRecoilValue } from 'recoil';
import { etaSecondsState } from '../atoms/orderState';  // นำเข้า Recoil state
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';  // นำเข้ารูปแบบการนำทาง

export default function OrderStatusFloating() {
  const eta = useRecoilValue(etaSecondsState);  // ดึงค่าจาก Recoil
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (eta <= 0) return <></>;  // ถ้าเวลาเหลือ 0 หรือไม่คงเหลือ ให้ไม่แสดงคอมโพเนนต์

  // ฟังก์ชันแปลงเวลาเป็นรูปแบบ "mm:ss"
  const formatTime = (seconds: number) =>
    `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  // ฟังก์ชันสำหรับการกดและไปที่หน้า OrderStatus
  const handlePress = () => {
    navigation.navigate('OrderStatus', { showAlert: false });
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity style={styles.container} onPress={handlePress}>
        <Text style={styles.headerText}>CURRENT TIME</Text>
        <View style={styles.timeWrapper}>
          <Text style={styles.timeText}>
            ⏰ {formatTime(eta)}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    marginTop: 15,  // เพิ่มระยะห่างระหว่าง header HUNGGO และแถบ
  },
  container: {
    backgroundColor: '#F44336',  // สีแดงตามที่ต้องการ
    borderRadius: 20,  // ขอบโค้งมน
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    width: '80%',  // ให้แถบพอดีกับหน้าจอ
    marginTop: 10,  // ระยะห่างจากหัวข้อ CURRENT TIME
  },
  headerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,  // ช่องว่างระหว่างข้อความ "CURRENT TIME" กับเวลา
  },
  timeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
});
