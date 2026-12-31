import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { isKeyboardInput } from "./hooks";

export type NavSource = "initial" | "pointer" | "keyboard" | "history";

type RouterValue = {
  path: string;
  hash: string;
  source: NavSource;
  navigate: (to: string, source?: NavSource) => void;
};

const RouterContext = createContext<RouterValue | null>(null);

export function normalizePath(pathname: string): string {
  if (!pathname) return "/";
  const trimmed = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return trimmed || "/";
}

export function splitHref(href: string): { path: string; hash: string } {
  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) {
    return { path: normalizePath(href), hash: "" };
  }
  const pathPart = href.slice(0, hashIndex);
  return {
    path: normalizePath(pathPart || "/"),
    hash: href.slice(hashIndex),
  };
}

function scrollToHash(hash: string) {
  if (!hash) {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    return;
  }
  const id = decodeURIComponent(hash.slice(1));
  const node = document.getElementById(id);
  if (node) {
    node.scrollIntoView({ block: "start" });
    node.classList.remove("is-pending");
    node.classList.add("is-revealed");
    return;
  }
  window.scrollTo(0, 0);
}

function historyKey(): string {
  const state = window.history.state as { solisonaKey?: string } | null;
  return state?.solisonaKey ?? "entry-0";
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const [hash, setHash] = useState(() => window.location.hash);
  const [source, setSource] = useState<NavSource>("initial");
  const scrollMap = useRef(new Map<string, number>());
  const restoring = useRef(false);
  const entryCount = useRef(0);

  const persistScroll = useCallback(() => {
    scrollMap.current.set(historyKey(), window.scrollY);
  }, []);

  const navigate = useCallback((to: string, nextSource?: NavSource) => {
    const next = splitHref(to);
    const currentPath = normalizePath(window.location.pathname);
    const currentHash = window.location.hash;
    const kind = nextSource ?? (isKeyboardInput() ? "keyboard" : "pointer");
    if (next.path === currentPath && next.hash === currentHash) {
      scrollToHash(next.hash);
      return;
    }
    persistScroll();
    entryCount.current += 1;
    const key = `entry-${entryCount.current}`;
    window.history.pushState({ solisonaKey: key }, "", `${next.path}${next.hash}`);
    setSource(kind);
    setPath(next.path);
    setHash(next.hash);
  }, [persistScroll]);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    if (!window.history.state || !(window.history.state as { solisonaKey?: string }).solisonaKey) {
      window.history.replaceState({ solisonaKey: "entry-0" }, "", window.location.href);
    }
    const onPop = () => {
      persistScroll();
      restoring.current = true;
      setSource("history");
      setPath(normalizePath(window.location.pathname));
      setHash(window.location.hash);
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    window.addEventListener("pagehide", persistScroll);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
      window.removeEventListener("pagehide", persistScroll);
    };
  }, [persistScroll]);

  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    const jump = () => {
      if (restoring.current && !hash) {
        const y = scrollMap.current.get(historyKey());
        if (typeof y === "number") {
          window.scrollTo(0, y);
          return;
        }
      }
      scrollToHash(hash);
    };
    jump();
    const frame = window.requestAnimationFrame(() => {
      jump();
      html.style.scrollBehavior = previous;
      restoring.current = false;
    });
    return () => {
      window.cancelAnimationFrame(frame);
      html.style.scrollBehavior = previous;
    };
  }, [path, hash]);

  const value = useMemo(() => ({ path, hash, source, navigate }), [path, hash, source, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const value = useContext(RouterContext);
  if (!value) {
    throw new Error("useRouter must be used inside RouterProvider");
  }
  return value;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

export function Link({ href, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    if (href.startsWith("http") || href.startsWith("mailto:") || rest.target === "_blank") {
      return;
    }
    event.preventDefault();
    const source: NavSource = event.detail === 0 || isKeyboardInput() ? "keyboard" : "pointer";
    navigate(href, source);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
