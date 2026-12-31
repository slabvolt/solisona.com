import { useEffect, useRef } from "react";
import { Layout } from "./components/Layout";
import { useInputModality, usePrefersReducedMotion } from "./hooks";
import { ClinicsPage } from "./pages/Clinics";
import { HardwarePage } from "./pages/Hardware";
import { HomePage } from "./pages/Home";
import { NotFoundPage } from "./pages/NotFound";
import { RoadmapPage } from "./pages/Roadmap";
import { RouterProvider, useRouter } from "./router";
import { applyRouteSeo } from "./seo";

function Routes() {
  const { path, hash, source } = useRouter();
  const reduced = usePrefersReducedMotion();
  const firstLoad = useRef(true);
  useInputModality();

  useEffect(() => {
    applyRouteSeo(path);
  }, [path]);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    const main = document.getElementById("main");
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const target = document.getElementById(id);
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        return;
      }
    }
    main?.focus({ preventScroll: true });
  }, [path, hash]);

  let page = <NotFoundPage />;
  if (path === "/") page = <HomePage />;
  else if (path === "/hardware") page = <HardwarePage />;
  else if (path === "/roadmap") page = <RoadmapPage />;
  else if (path === "/clinics") page = <ClinicsPage />;

  const animate =
    source === "pointer" && !hash && !reduced;
  const fadeOnly = source === "pointer" && !hash && reduced;

  return (
    <Layout>
      <div
        className={
          animate ? "route-view is-entering" : fadeOnly ? "route-view is-entering is-fade" : "route-view"
        }
        key={`${path}${hash}`}
      >
        {page}
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <Routes />
    </RouterProvider>
  );
}
