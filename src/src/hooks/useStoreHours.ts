import { useEffect, useState } from 'react';
import { getEcuadorStoreStatus, type StoreHoursStatus } from '../utils/hours';

export function useStoreHours(): StoreHoursStatus {
  const [status, setStatus] = useState<StoreHoursStatus>(() => getEcuadorStoreStatus());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStatus(getEcuadorStoreStatus());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return status;
}
