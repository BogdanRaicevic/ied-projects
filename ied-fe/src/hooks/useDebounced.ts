import { useEffect, useState } from "react";

// The value once it stops changing, so a table doesn't search on every letter.
export const useDebounced = <T>(value: T) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), 300);
    return () => clearTimeout(timer);
  }, [value]);

  return debounced;
};
