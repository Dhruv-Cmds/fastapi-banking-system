import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { errorMessage } from "../api/api";

// Loads data whenever `key` changes. Pass key = null to skip loading.
export function useQuery(key, fetcher) {
  const [result, setResult] = useState({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (key === null) return;
    let stale = false;
    fetcher()
      .then((r) => !stale && setResult({ key, data: r.data }))
      .catch((e) => !stale && setResult({ key, error: errorMessage(e) }));
    return () => {
      stale = true;
    };
    // `key` identifies the request that `fetcher` makes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = result.key === key ? result : {};

  return {
    data: current.data,
    error: current.error,
    loading: key !== null && !current.data && !current.error,
    reload,
  };
}

const subscribe = (callback) => {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};

// "#/payments/deposit" -> ["payments", "deposit"]
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return hash.replace(/^#\/?/, "").split("/");
}
