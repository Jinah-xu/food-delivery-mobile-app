import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';  // ลบการใช้งาน setPersistence และ getReactNativePersistence
import AsyncStorage from '@react-native-async-storage/async-storage';  // นำเข้า AsyncStorage (แต่ไม่ได้ใช้ในที่นี้)

const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initializing Firebase app
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ตั้งค่า Firebase Auth โดยไม่ใช้ persistence
const auth = getAuth(app);  // ไม่ต้องตั้งค่า persistence

export { app, db, auth };
