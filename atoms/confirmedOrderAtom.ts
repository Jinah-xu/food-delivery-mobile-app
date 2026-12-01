import { atom } from 'recoil';

export const confirmedOrderState = atom({
  key: 'confirmedOrderState',
  default: {
    restaurantName: '',
    items: [], // array of { id, name, price, quantity, image }
  },
});
