// atoms/orderState.ts
import { atom } from 'recoil';
import { CartState } from './cartAtom'; // import CartState ให้ตรง


export const etaSecondsState = atom<number>({
  key: 'etaSecondsState',
  default: 0,
});

export const confirmedOrderState = atom<any>({
  key: 'confirmedOrderState',
  default: null,
});

export const orderInProgressState = atom<boolean>({
  key: 'orderInProgressState',
  default: false,
});
