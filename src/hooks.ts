import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  const media = window.matchMedia(REDUCED_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}

type InputKind = "pointer" | "keyboard";

let lastInput: InputKind = "pointer";
let inputListeners = 0;

function setInputKind(kind: InputKind) {
  lastInput = kind;
  document.documentElement.dataset.input = kind;
}

function onPointerDown() {
  setInputKind("pointer");
}

function onKeyDown(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  setInputKind("keyboard");
}

export function useInputModality(): void {
  useEffect(() => {
    if (inputListeners === 0) {
      document.documentElement.dataset.input = lastInput;
      document.addEventListener("pointerdown", onPointerDown, true);
      document.addEventListener("keydown", onKeyDown, true);
    }
    inputListeners += 1;
    return () => {
      inputListeners -= 1;
      if (inputListeners === 0) {
        document.removeEventListener("pointerdown", onPointerDown, true);
        document.removeEventListener("keydown", onKeyDown, true);
      }
    };
  }, []);
}

export function isKeyboardInput(): boolean {
  return lastInput === "keyboard";
}

export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia(REDUCED_QUERY).matches) return;

    const reveal = () => {
      node.classList.remove("is-pending");
      node.classList.add("is-revealed");
    };

    const hashId = window.location.hash.slice(1);
    if (hashId && (node.id === hashId || node.querySelector(`#${CSS.escape(hashId)}`))) {
      reveal();
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      return;
    }

    node.classList.add("is-pending");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          reveal();
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    observer.observe(node);

    const onFocus = () => reveal();
    node.addEventListener("focusin", onFocus);
    const fallback = window.setTimeout(reveal, 1400);

    return () => {
      observer.disconnect();
      node.removeEventListener("focusin", onFocus);
      window.clearTimeout(fallback);
    };
  }, []);

  return ref;
}

export function fadeDetail(node: HTMLElement | null): void {
  if (!node) return;
  if (isKeyboardInput()) return;
  if (window.matchMedia(REDUCED_QUERY).matches) return;

  const current = Number.parseFloat(getComputedStyle(node).opacity);
  const from = Number.isFinite(current) ? Math.min(current, 0.35) : 0.35;
  for (const animation of node.getAnimations()) {
    animation.cancel();
  }
  node.animate([{ opacity: from }, { opacity: 1 }], {
    duration: 180,
    easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    fill: "none",
  });
}

export function useDetailFade<T extends HTMLElement>(token: string): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    fadeDetail(ref.current);
  }, [token]);

  return ref;
}

export function useFontsReady(): boolean {
  const [ready, setReady] = useState(() => document.fonts?.status === "loaded");

  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return ready;
}
