export type RootStackParamList = {
  Login: { fromLogout?: boolean }; // ✅ แก้ให้รู้จัก Login
  Signup: undefined;
  Home: undefined;
  Menu: { restaurantId: string }; // ✅ แก้ให้รู้จัก Menu + พารามิเตอร์
  Cart: undefined;
  ConfirmOrder: undefined;
  Map: undefined;
  OrderHistory: undefined;
  Profile: undefined;
  OrderStatus: { showAlert?: boolean };
  Countdown: undefined; // ถ้าใช้ OrderStatusFloating
  Search: undefined; // ✅ แก้ให้รู้จัก Search (สำหรับปุ่มแว่นขยาย)
  MainTabs: undefined;
};
