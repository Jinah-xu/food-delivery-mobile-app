import { atom } from 'recoil';

// Type สำหรับรายการอาหารในตะกร้า
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: any;
}

// ✅ เพิ่ม restaurantName ใน CartState
export interface CartState {
  restaurantId: string | null;
  restaurantName: string | null;
  items: CartItem[];
}

// ✅ เพิ่ม default ค่า restaurantName
export const cartState = atom<CartState>({
  key: 'cartState',
  default: {
    restaurantId: null,
    restaurantName: null,
    items: [],
  },
});

