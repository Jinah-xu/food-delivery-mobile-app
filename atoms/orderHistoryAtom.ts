import { atom } from 'recoil';

export type Order = {
  items: string[];
  totalPrice: number;
  time: string;
};

export const orderHistoryState = atom<Order[]>({
  key: 'orderHistoryState',
  default: [],
});
