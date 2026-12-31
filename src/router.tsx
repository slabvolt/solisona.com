import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

type RouterValue = {
  path: string;
  hash: string;
  navigate: (to: string) => void;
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
    return;
  }
  window.scrollTo(0, 0);
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const [hash, setHash] = useState(() => window.location.hash);

  const navigate = useCallback((to: string) => {
    const next = splitHref(to);
    const currentPath = normalizePath(window.location.pathname);
    const currentHash = window.location.hash;
    if (next.path === currentPath && next.hash === currentHash) {
      scrollToHash(next.hash);
      return;
    }
    window.history.pushState({}, "", `${next.path}${next.hash}`);
    setPath(next.path);
    setHash(next.hash);
  }, []);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const onPop = () => {
      setPath(normalizePath(window.location.pathname));
      setHash(window.location.hash);
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    const jump = () => scrollToHash(hash);
    jump();
    const frame = window.requestAnimationFrame(() => {
      jump();
      html.style.scrollBehavior = previous;
    });
    return () => {
      window.cancelAnimationFrame(frame);
      html.style.scrollBehavior = previous;
    };
  }, [path, hash]);

  const value = useMemo(() => ({ path, hash, navigate }), [path, hash, navigate]);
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
    navigate(href);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
