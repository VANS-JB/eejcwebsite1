import { useEffect, useRef, useState } from "react";

type Options = IntersectionObserverInit & { once?: boolean };
type Callback = (intersecting: boolean) => void;

let sharedObserver: IntersectionObserver | null = null;
const listeners = new WeakMap<Element, { cb: Callback; once: boolean }>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return null;
  if (sharedObserver) return sharedObserver;

  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const record = listeners.get(entry.target);
        if (!record) continue;
        if (entry.isIntersecting) {
          record.cb(true);
          if (record.once) {
            sharedObserver?.unobserve(entry.target);
            listeners.delete(entry.target);
          }
        } else if (!record.once) {
          record.cb(false);
        }
      }
    },
    { threshold: 0.05, rootMargin: "0px 0px -4% 0px" }
  );

  return sharedObserver;
}

/** Détecte quand un élément entre dans le viewport via un observer partagé unique. */
export function useInView<T extends HTMLElement = HTMLDivElement>(options?: Options) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const once = options?.once ?? true;
  const customThreshold = options?.threshold;
  const customMargin = options?.rootMargin;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (customThreshold === undefined && customMargin === undefined) {
      const obs = getSharedObserver();
      if (!obs) {
        setInView(true);
        return;
      }
      listeners.set(el, { cb: setInView, once });
      obs.observe(el);
      return () => {
        obs.unobserve(el);
        listeners.delete(el);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setInView(false);
        }
      },
      {
        threshold: customThreshold ?? 0.05,
        rootMargin: customMargin ?? "0px 0px -4% 0px",
      }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, inView };
}
