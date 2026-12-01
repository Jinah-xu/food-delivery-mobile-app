import { useEffect } from 'react';
import { useRecoilState } from 'recoil';
import { etaSecondsState } from '../atoms/orderState';

export default function GlobalCountdownManager() {
  const [eta, setEta] = useRecoilState(etaSecondsState);

  useEffect(() => {
    if (eta <= 0) return;

    const interval = setInterval(() => {
      setEta(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [eta]);

  return null;
}
