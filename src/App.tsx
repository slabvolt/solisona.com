import { useEffect } from "react";
import { Layout } from "./components/Layout";
import { ClinicsPage } from "./pages/Clinics";
import { HardwarePage } from "./pages/Hardware";
import { HomePage } from "./pages/Home";
import { NotFoundPage } from "./pages/NotFound";
import { RoadmapPage } from "./pages/Roadmap";
import { RouterProvider, useRouter } from "./router";
import { applyRouteSeo } from "./seo";

function Routes() {
  const { path } = useRouter();

  useEffect(() => {
    applyRouteSeo(path);
  }, [path]);

  let page = <NotFoundPage />;
  if (path === "/") page = <HomePage />;
  else if (path === "/hardware") page = <HardwarePage />;
  else if (path === "/roadmap") page = <RoadmapPage />;
  else if (path === "/clinics") page = <ClinicsPage />;

  return <Layout>{page}</Layout>;
}

export default function App() {
  return (
    <RouterProvider>
      <Routes />
    </RouterProvider>
  );
}
