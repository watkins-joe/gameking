// hooks/useMultiPressConfirm.ts
import { useCallback, useEffect, useRef, useState } from "react";

export function useMultiPressConfirm(
  onConfirm: () => void,
  required = 5,
  windowMs = 2000,
) {
  const [count, setCount] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    setCount(0);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const press = () => {
    clearTimeout(timer.current);
    const next = count + 1;
    if (next >= required) {
      setCount(0);
      onConfirm();
      return;
    }
    setCount(next);
    timer.current = setTimeout(() => setCount(0), windowMs);
  };

  return { count, required, press, cancel };
}
