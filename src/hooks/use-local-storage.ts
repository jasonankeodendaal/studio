
"use client";

import { useState, useCallback, useEffect } from 'react';

// Guard against undefined window object during server-side rendering
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

// Custom hook to manage state with browser's localStorage
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  
  // A function to read the value from localStorage
  const readValue = useCallback((): T => {
    // If not in a browser, return the initial value
    if (!isBrowser()) {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      // Parse stored json or if none, return initialValue
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return initialValue;
    }
  }, [initialValue, key]);

  // State to store our value
  // Pass initial state function to useState so logic is only executed once
  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Return a wrapped version of useState's setter function that ...
  // ... persists the new value to localStorage.
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      if (!isBrowser()) {
        console.warn(
          `Tried setting localStorage key “${key}” even though environment is not a client`,
        );
        return;
      }

      try {
        // Allow value to be a function so we have same API as useState
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        // Save state
        setStoredValue(valueToStore);
        // Save to local storage
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        // We dispatch a custom event so other tabs listening to the same key can update
        window.dispatchEvent(new Event('local-storage'));
      } catch (error) {
        console.warn(`Error setting localStorage key “${key}”:`, error);
      }
    },
    [key, storedValue]
  );

  // Listen for changes to the key in other tabs
  useEffect(() => {
    // setStoredValue(readValue()); // this was causing a re-render loop
    
    const handleStorageChange = (e: StorageEvent | CustomEvent) => {
        if ((e as StorageEvent)?.key && (e as StorageEvent).key !== key) {
            return;
        }
       setStoredValue(readValue());
    };

    if (isBrowser()) {
      window.addEventListener('storage', handleStorageChange);
      // We use a custom event to trigger updates on the same page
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
