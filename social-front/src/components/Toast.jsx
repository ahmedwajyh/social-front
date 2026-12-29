import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [item, setItem] = useState(null);
  const timer = useRef();
  const toast = useCallback((message, isError = false) => {
    clearTimeout(timer.current);
    setItem({ message, isError });
    timer.current = setTimeout(() => setItem(null), isError ? 7000 : 3000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {item && (
        <div id="toast" role="status" className={item.isError ? "err" : ""} style={{ display: "block" }}>
          {item.message}
        </div>
      )}
    </ToastContext.Provider>
  );
}
