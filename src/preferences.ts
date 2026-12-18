import { useState, useEffect } from "react";
export function usePreference<T>(key: string, fallback: T, valid?: (value: T) => boolean) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem("fretlab.pref." + key);
      if (raw !== null) {
        const v = JSON.parse(raw) as T;
        if (!valid || valid(v)) return v;
      }
    } catch {}
    return fallback;
  });
  useEffect(() => {
    try {
      localStorage.setItem("fretlab.pref." + key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue] as const;
}
export const fretValid = (n: number) => Number.isInteger(n) && n >= 0 && n <= 24;
