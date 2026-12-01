// atoms/orderAtom.ts
import { atom } from 'recoil';

export const orderHistoryState = atom({
  key: 'orderHistoryState',  // ชื่อของ atom
  default: [],               // ค่าเริ่มต้นเป็น array ว่าง
});
