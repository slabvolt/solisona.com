import { useState } from "react";
import { useDetailFade } from "../hooks";

const SLEDS = [
  { label: "Size 13 zinc-air", detail: "Replaceable cell" },
  { label: "Size 675 zinc-air", detail: "Larger cell" },
  { label: "Drop-in Li-ion", detail: "Same dock" },
] as const;

const CHIPS = [
  { label: "ADAU1787", detail: "Audio DSP" },
  { label: "nRF5340", detail: "Bluetooth SoC" },
] as const;

const HERO_VISUAL = {
  src: "/images/solisona-combined-hero.png",
  alt: "Conceptual system architecture diagram of Solisona: acoustic field, isometric 3-layer stack, and blueprint labels for the Rev A.3 front-end, DSP core, and power sled",
  caption:
    "Conceptual system architecture for Rev A.3. Open-source engineering diagram, not a built unit.",
} as const;

const GALLERY_VIEWS = [
  {
    id: "acoustic",
    label: "Acoustic field",
    src: "/images/solisona-acoustic-field.png",
    alt: "Conceptual acoustic field diagram of the 11 mm dual-mic cardioid pair, with overlapping teal waveforms from 250 Hz to 8 kHz",
    caption:
      "Conceptual acoustic field for the 11 mm dual-mic cardioid and 8-band WDRC. Not a photograph of a built aid.",
  },
  {
    id: "stack",
    label: "Modular stack",
    src: "/images/solisona-modular-stack.png",
    alt: "Isometric conceptual 3-layer stack showing the acoustic front-end, 6-layer DSP and BLE core, and modular power sled",
    caption:
      "Conceptual 3-layer stack: acoustic front-end, DSP and BLE core, and modular power sled.",
  },
  {
    id: "blueprint",
    label: "Blueprint",
    src: "/images/solisona-blueprint.png",
    alt: "Engineering blueprint of the Solisona signal path, nRF5340 control, modular power sled, and IEC 711 safety gate",
    caption:
      "Engineering blueprint of signal, power, and the IEC 711 safety gate. Pre-bench research, Rev A.3.",
  },
] as const;

type HardwareSceneProps = {
  priority?: boolean;
  variant?: "hero" | "gallery";
};

export function HardwareScene({ priority = false, variant = "hero" }: HardwareSceneProps) {
  const [viewId, setViewId] = useState<(typeof GALLERY_VIEWS)[number]["id"]>("acoustic");
  const view = GALLERY_VIEWS.find((item) => item.id === viewId) ?? GALLERY_VIEWS[0];
  const visual = variant === "gallery" ? view : HERO_VISUAL;
  const frameRef = useDetailFade<HTMLDivElement>(variant === "gallery" ? view.id : "hero");

  return (
    <figure className="hero-hardware">
      {variant === "gallery" ? (
        <div className="view-switch" role="group" aria-label="Conceptual architecture views">
          {GALLERY_VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="seg-btn"
              aria-pressed={item.id === view.id}
              onClick={() => setViewId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="studio-frame diagram-frame" ref={frameRef}>
        <img
          src={visual.src}
          alt={visual.alt}
          width={1600}
          height={1100}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
        />
      </div>
      <ul className="spec-plate">
        {[...SLEDS, ...CHIPS].map((item) => (
          <li key={item.label}>
            <strong>{item.label}</strong>
            <span>{item.detail}</span>
          </li>
        ))}
      </ul>
      <figcaption className="render-note">{visual.caption}</figcaption>
    </figure>
  );
}
