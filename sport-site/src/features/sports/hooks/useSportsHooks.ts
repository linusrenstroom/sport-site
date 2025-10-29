 import { useEffect, useState } from "react";
import { SportsApi } from "../api";
import type { Sport } from "../types/sports"

function pickList<T>(res: unknown, field: string): T[] {
  if (Array.isArray(res)) return res;
  if (res && typeof res === "object" && Array.isArray((res as any)[field])) {
    return (res as any)[field];
  }
  return [];
}



export function useSports() {
  const [data, setData] = useState<Sport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.sports();
        if (!live) return;
        setData(pickList<Sport>(res, "sports"));
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  return { data, loading, err };
}