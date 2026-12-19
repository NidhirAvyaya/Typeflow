"use client";

import { useEffect, useState } from "react";
import type { LocalUserData } from "@/types/typing";
import { loadLocalData } from "./storage";

const EMPTY: LocalUserData = { version: 1, results: [], aiReports: [] };

export function useUserData() {
  const [data, setData] = useState<LocalUserData>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setData(loadLocalData());
      setHydrated(true);
    };
    sync();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "typeflow:user-data:v1") {
        sync();
      }
    };

    window.addEventListener("typeflow:data-updated", sync);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("typeflow:data-updated", sync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return { data, hydrated };
}
