import { useCallback, useEffect, useRef, useState } from "react";

// بيحمّل البيانات، وبيسيب القديمة ظاهرة وهو بيعمل reload
export function useLoad(loader, key = "") {
  const [state, setState] = useState({ key, data: null, error: null });
  const latest = useRef(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async () => {
    const id = ++latest.current;
    try {
      const data = await loaderRef.current();
      if (id === latest.current) setState({ key, data, error: null });
    } catch (error) {
      if (id === latest.current) setState((s) => ({ ...s, key, error }));
    }
  }, [key]);

  useEffect(() => { reload(); }, [reload]);

  const fresh = state.key === key;
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, reload };
}
