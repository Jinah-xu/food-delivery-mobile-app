import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRecoilValue } from 'recoil';
import { etaSecondsState } from '../atoms/orderState';

export default function CountdownComponent() {
  const timeLeft = useRecoilValue(etaSecondsState);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (timeLeft <= 0) {
    return null; // เวลา 0 แล้วไม่ต้องแสดง
  }

  return (
    <View style={styles.container}>
      <Text style={styles.timer}>{formatTime(timeLeft)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 40,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  timer: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
});
