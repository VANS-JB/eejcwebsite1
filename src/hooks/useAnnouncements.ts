import { useCallback, useEffect, useState } from "react";
import { announcements as fallback, type Announcement } from "@/data/site";

let cached = fallback;
let inFlight: Promise<Announcement[]> | null = null;
const listeners = new Set<(announcements: Announcement[]) => void>();

function loadAnnouncements(): Promise<Announcement[]> {
  if (inFlight) return inFlight;
  inFlight = fetch("/api/announcements", { cache: "no-store" })
    .then((response) => {
      const type = response.headers.get("content-type") || "";
      if (!response.ok || !type.includes("application/json")) {
        return null;
      }
      return response.json();
    })
    .then((data) => {
      if (data && Array.isArray(data.announcements)) {
        cached = data.announcements;
        listeners.forEach((listener) => listener(cached));
      }
      return cached;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>(cached);
  const refresh = useCallback(() => {
    loadAnnouncements().catch(() => {
      // Conserve les dernières annonces disponibles si le réseau ou l'API est indisponible.
    });
  }, []);

  useEffect(() => {
    listeners.add(setAnnouncements);
    let timer = 0;
    let idleId = 0;

    const scheduleRefresh = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === "function") {
        idleId = win.requestIdleCallback(() => refresh(), { timeout: 3500 });
      } else {
        timer = window.setTimeout(refresh, 1800);
      }
    };

    if (document.readyState === "complete") {
      scheduleRefresh();
    } else {
      window.addEventListener("load", scheduleRefresh, { once: true });
    }

    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);

    return () => {
      listeners.delete(setAnnouncements);
      window.removeEventListener("load", scheduleRefresh);
      window.removeEventListener("focus", onFocus);
      window.clearTimeout(timer);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
    };
  }, [refresh]);

  return { announcements, refresh };
}
