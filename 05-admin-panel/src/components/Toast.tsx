import { useCallback, useState } from 'react';

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);

  const showToast = useCallback((text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 2200);
  }, []);

  const ToastView = message ? <div className="toast">{message}</div> : null;

  return { showToast, ToastView };
}
