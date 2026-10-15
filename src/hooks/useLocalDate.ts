import { useEffect, useState } from 'react';
import { localDateKey } from '../utils/semesterSchedule';

export function useLocalDate() {
  const [today, setToday] = useState(() => localDateKey(new Date()));
  useEffect(() => {
    let timer: number;
    const check = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setToday(localDateKey(now));
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(check, next.getTime() - now.getTime() + 50);
    };
    check();
    window.addEventListener('focus', check);
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', check);
    const interval = window.setInterval(check, 60_000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      window.removeEventListener('focus', check);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}
