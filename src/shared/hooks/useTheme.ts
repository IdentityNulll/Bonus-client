import { useCallback, useEffect, useState } from 'react';

const KEY = 'bonus.theme';

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
  }, [dark]);

  return { dark, toggle: useCallback(() => setDark((d) => !d), []) };
}
