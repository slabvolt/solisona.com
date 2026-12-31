const SLEDS = [
  { label: "Size 13 zinc-air", detail: "Replaceable cell" },
  { label: "Size 675 zinc-air", detail: "Larger cell" },
  { label: "Drop-in Li-ion", detail: "Same dock" },
] as const;

const CHIPS = [
  { label: "ADAU1787", detail: "Audio DSP" },
  { label: "nRF5340", detail: "Bluetooth SoC" },
] as const;

export function HardwareScene({ priority = false }: { priority?: boolean }) {
  return (
    <figure className="hero-hardware">
      <div className="studio-frame hero-render">
        <img
          src="/images/hero-concept-render.jpg"
          alt="Concept render of the Solisona behind-the-ear shell in translucent smoky teal, with a brushed titanium spine and a detachable battery module"
          width={1152}
          height={864}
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
      <figcaption className="render-note">Concept render of the Rev A.3 shell. Not a built unit.</figcaption>
    </figure>
  );
}
