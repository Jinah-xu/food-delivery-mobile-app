import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { getDatabase, ref, onValue } from 'firebase/database';
import { getAuth, onAuthStateChanged } from 'firebase/auth';  // นำเข้า onAuthStateChanged
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import OrderStatusFloating from '../components/OrderStatusFloating';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { app } from '../firebaseConfig';
import logoImageMap from '../constants/logoImageMap';  // นำเข้า logoImageMap

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);  // สถานะการล็อกอิน
  const navigation = useNavigation<NavigationProp>();
  const auth = getAuth(app);

  useEffect(() => {
    // ตรวจสอบสถานะการล็อกอินของผู้ใช้
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsLoggedIn(true);  // ถ้าผู้ใช้ล็อกอิน
      } else {
        setIsLoggedIn(false);  // ถ้าผู้ใช้ล็อกเอาท์
      }
    });

    // ดึงข้อมูลร้านอาหารจาก Firebase
    const db = getDatabase(app);
    const restaurantRef = ref(db, 'restaurant');
    const unsubscribe = onValue(restaurantRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((key) => ({ id: key, ...data[key] }));
        setRestaurants(list);
      }
    });

    // ทำการยกเลิกการสมัครสมาชิกเมื่อ component unmount
    return () => {
      unsubscribe();
      unsubscribeAuth();
    };
  }, []);

  const filtered = restaurants.filter((r) =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>HUNGGO</Text>
        <TouchableOpacity style={styles.searchButton} onPress={() => setShowSearch(!showSearch)}>
          <Ionicons name="search" size={24} color="black" />
        </TouchableOpacity>
      </View>

      {/* แสดง OrderStatusFloating หากผู้ใช้ล็อกอิน */}
      {isLoggedIn && <OrderStatusFloating />}

      {/* Search Bar (Toggle) */}
      {showSearch && (
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants..."
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      )}

      {/* Restaurant List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Menu', { restaurantId: item.id })}
          >
            {/* โลโก้ร้านจาก logoImageMap */}
            <Image
              source={logoImageMap[item.name]}  // ใช้ชื่อร้านเพื่อดึงโลโก้
              style={styles.image}
            />
            <View style={styles.cardContent}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>
                ⭐ {item.rating || '4.5'} | {item.distance}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  header: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  logo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#EA4335',
  },
  searchButton: {
    position: 'absolute',
    right: 0,
    top: 13,
    padding: 10,
  },
  searchInput: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  detail: {
    color: '#777',
  },
});

