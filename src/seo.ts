import { SITE_URL } from "./config";

export type RouteSeo = {
  title: string;
  description: string;
  path: string;
};

export const ROUTE_SEO: Record<string, RouteSeo> = {
  "/": {
    path: "/",
    title: "Solisona: Open-source repairable hearing aid research, Rev A.3",
    description:
      "Solisona is an open-source, repairable behind-the-ear hearing aid research project at Rev A.3. Hardware, firmware, and CAD are licensed AGPL-3.0-or-later. Pre-bench research, not a certified medical device.",
  },
  "/hardware": {
    path: "/hardware",
    title: "Solisona hardware: Rev A.3 PCB, sleds, and sealed shell",
    description:
      "Rev A.3 wearable hardware for Solisona: dual-chip architecture, Option B PCB pads aligned with CAD, modular battery sleds, dry-and-charge dock, and the 11 mm cardioid beamformer. WIP prototype, not ready to order.",
  },
  "/roadmap": {
    path: "/roadmap",
    title: "Solisona roadmap: bench firmware, wearable Rev A.3, and later work",
    description:
      "Solisona stage progress from the Teensy 4.1 bench to the nRF5340 wearable scaffold, plus unbuilt explorations. Dates are not set. Nothing has been ordered or run on hardware.",
  },
  "/clinics": {
    path: "/clinics",
    title: "Solisona for SA audiologists, clinics, and early supporters",
    description:
      "Register interest in Solisona as a South African audiologist, clinic, university department, or early supporter. Pre-bench research, not a certified or SAHPRA-registered medical device.",
  },
};

const NOT_FOUND_SEO: RouteSeo = {
  path: "/",
  title: "Page not found: Solisona",
  description:
    "That Solisona page does not exist. Return to the research overview, hardware notes, roadmap, or clinic interest page.",
};

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement(selector.startsWith("link") ? "link" : "meta");
    document.head.appendChild(node);
  }
  for (const [key, value] of Object.entries(attributes)) {
    node.setAttribute(key, value);
  }
}

export function applyRouteSeo(pathname: string) {
  const seo = ROUTE_SEO[pathname] ?? NOT_FOUND_SEO;
  const canonical = `${SITE_URL}${seo.path === "/" ? "/" : seo.path}`;

  document.title = seo.title;
  upsertMeta('meta[name="description"]', { name: "description", content: seo.description });
  upsertMeta('link[rel="canonical"]', { rel: "canonical", href: canonical });
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: seo.title });
  upsertMeta('meta[property="og:description"]', {
    property: "og:description",
    content: seo.description,
  });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonical });
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: seo.title });
  upsertMeta('meta[name="twitter:description"]', {
    name: "twitter:description",
    content: seo.description,
  });
}
