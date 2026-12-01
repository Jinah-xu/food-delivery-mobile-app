// atoms/locationAtom.ts
import { atom } from 'recoil';

export const userLocationState = atom<{
  latitude: number;
  longitude: number;
} | null>({
  key: 'userLocationState',
  default: null,
});
