
"use client";

import { useState, useCallback, useEffect } from 'react';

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

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    if (!isBrowser()) {
      console.warn(
        `Tried setting localStorage key “${key}” even though environment is not a client`,
      );
      return;
    }

    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      setStoredValue(valueToStore);
      // We dispatch a custom event so other tabs can listen for changes
      window.dispatchEvent(new Event('local-storage'));
    } catch (error) {
      console.warn(`Error setting localStorage key “${key}”:`, error);
    }
  }, [key, storedValue]);

  // This effect will only run on the client, and only when the key changes.
  useEffect(() => {
    setStoredValue(readValue());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent | CustomEvent) => {
        // For 'storage' event, check if the key matches.
        // For 'local-storage' (custom event), we update regardless,
        // as it's fired by our own setValue function.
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
