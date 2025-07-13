
"use client";

import { useState, useCallback, useEffect } from 'react';

// This hook is no longer the primary data source but can be kept for client-side-only state if needed.
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const readValue = useCallback((): T => {
    if (!isBrowser()) {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return initialValue;
    }
  }, [initialValue, key]);

  const [storedValue, setStoredValue] = useState<T>(initialValue);

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    if (!isBrowser()) {
      console.warn(
        `Tried setting localStorage key “${key}” even though environment is not a client`,
      );
      return;
    }

    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      setStoredValue(valueToStore);
      window.dispatchEvent(new Event('local-storage'));
    } catch (error) {
      console.warn(`Error setting localStorage key “${key}”:`, error);
    }
  }, [key, storedValue]);
  
  useEffect(() => {
    setStoredValue(readValue());
  }, [readValue]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent | CustomEvent) => {
        if (e instanceof StorageEvent && e.key !== key) {
            return;
        }
       setStoredValue(readValue());
    };

    if (isBrowser()) {
      window.addEventListener('storage', handleStorageChange);
      window.addEventListener('local-storage', handleStorageChange);
    }

    return () => {
      if (isBrowser()) {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('local-storage', handleStorageChange);
      }
    };
  }, [key, readValue]);

  return [storedValue, setValue];
}
