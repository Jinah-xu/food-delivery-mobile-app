import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  SafeAreaView,
  Image,
} from 'react-native';
import { useRecoilState, useRecoilValue } from 'recoil';
import { cartState } from '../atoms/cartAtom';
import { orderInProgressState } from '../atoms/orderState';
import { getAuth } from 'firebase/auth';
import { app } from '../firebaseConfig';
import { getDatabase, ref, onValue } from 'firebase/database';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import OrderStatusFloating from '../components/OrderStatusFloating';
import { Ionicons } from '@expo/vector-icons';
import backgroundImageMap from '../constants/backgroundImageMap';
import menuImageMap from '../constants/menuImageMap';
import logoImageMap from '../constants/logoImageMap';

type MenuScreenRouteProp = RouteProp<RootStackParamList, 'Menu'>;

export default function MenuScreen() {
  const [cart, setCart] = useRecoilState(cartState);
  const orderInProgress = useRecoilValue(orderInProgressState);
  const route = useRoute<MenuScreenRouteProp>();
  const { restaurantId } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [searchTerm, setSearchTerm] = useState('');
  const [restaurant, setRestaurant] = useState<any>(null);
  const auth = getAuth(app);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    const db = getDatabase(app);
    const restaurantRef = ref(db, `restaurant/${restaurantId}`);
    const unsubscribe = onValue(restaurantRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setRestaurant(data);
      }
    });

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      setIsLoggedIn(!!user);
    });

    return () => {
      unsubscribe();
      unsubscribeAuth();
    };
  }, [restaurantId]);

  const restaurantName = restaurant?.name || '';

  const filteredFoods = restaurant?.menu
    ? Object.entries(restaurant.menu).map(([id, food]: [string, any]) => ({
        id,
        ...food,
      })).filter((food) =>
        food.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const handleAddToCart = (item: any) => {
    if (orderInProgress) {
      Alert.alert('Order In Progress', 'Please wait for your current order to complete before adding new items.');
      return;
    }

    const newItemId = `${restaurantId}_${item.name}`;
    const existingIndex = cart.items.findIndex((i) => i.id === newItemId);

    const itemWithImage = {
      id: newItemId,
      name: item.name,
      price: item.price,
      quantity: 1,
      image: menuImageMap[item.name] ?? null,
    };

    if (cart.restaurantId && cart.restaurantId !== restaurantId) {
      Alert.alert(
        'One Store Only',
        'You can only order from one restaurant at a time. Clear your cart first.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Clear Cart',
            onPress: () => {
              setCart({
                restaurantId,
                restaurantName,
                items: [itemWithImage],
              });
            },
          },
        ]
      );
    } else if (existingIndex !== -1) {
      const updated = cart.items.map((i, idx) =>
        idx === existingIndex
          ? { ...i, quantity: i.quantity + 1 }
          : i
      );
      setCart({
        restaurantId,
        restaurantName,
        items: updated,
      });
    } else {
      setCart({
        restaurantId,
        restaurantName,
        items: [...cart.items, itemWithImage],
      });
    }
  };

  const handleViewCart = () => {
    if (!auth.currentUser) {
      Alert.alert('Login Required', 'Please login to view your cart.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Login',
          onPress: () => navigation.navigate('Login', { fromLogout: false }),
        },
      ]);
    } else {
      navigation.navigate('Cart');
    }
  };

  const totalQuantity = cart.items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.menuCard}>
      <Image
        source={menuImageMap[item.name] ?? { uri: 'https://placehold.co/70x70?text=Food' }}
        style={styles.menuImage}
      />
      <View style={styles.menuContent}>
        <Text style={styles.menuName}>{item.name}</Text>
        <Text style={styles.menuDesc} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.menuBottom}>
          <Text style={styles.menuPrice}>฿{item.price}</Text>
          <TouchableOpacity onPress={() => handleAddToCart(item)}>
            <Ionicons name="cart" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.headerImageContainer}>
        <Image
          source={backgroundImageMap[restaurant?.name] ?? { uri: 'https://placehold.co/600x180?text=Restaurant' }}
          style={styles.headerImage}
        />
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Image
          source={logoImageMap[restaurant?.name] ?? { uri: 'https://placehold.co/70x70?text=Logo' }}
          style={styles.logoImage}
        />
      </View>

      {isLoggedIn && <OrderStatusFloating />}

      <View style={styles.infoBox}>
        <Text style={styles.restaurantName} numberOfLines={1}>
          {restaurant?.name}
        </Text>
        <Text style={styles.ratingText}>
          ⭐ {restaurant?.rating || '4.5'} | {restaurant?.distance}
        </Text>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color="#aaa" />
        <TextInput
          placeholder="Search food..."
          value={searchTerm}
          onChangeText={setSearchTerm}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredFoods}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
      />

      {cart.items.length > 0 && (
        <TouchableOpacity style={styles.viewCartButton} onPress={handleViewCart}>
          <Text style={styles.viewCartText}>VIEW CART ({totalQuantity})</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  headerImageContainer: {
    position: 'relative',
    width: '100%',
    height: 180,
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 6,
  },
  logoImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    position: 'absolute',
    alignSelf: 'center',
    top: 130,
    borderWidth: 2,
    borderColor: '#fff',
  },
  infoBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    marginTop: 20,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  ratingText: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
  searchBar: {
    backgroundColor: '#ddd',
    marginHorizontal: 16,
    marginBottom: 12,
    marginTop: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  menuCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  menuImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  menuName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuDesc: {
    fontSize: 14,
    color: '#666',
    marginVertical: 4,
  },
  menuBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  viewCartButton: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: '#EA4335',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 40,
    zIndex: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  viewCartText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
