"use client";

import { useEffect } from "react";
import { useTrackerStore } from "@/store/use-tracker-store";

export function ThemeSync() {
  const darkMode = useTrackerStore((state) => state.settings.darkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return null;
}
