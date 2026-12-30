import { useState } from "react";
import { SledDiagram } from "./SledDiagram";

const SLEDS = [
  {
    id: "size13",
    name: "Size 13 zinc-air",
    summary: "Everyday replaceable cell. No charging downtime.",
    chemistry: "Zinc-air, about 1.45 V down toward 0.9 V",
    door: "Hinged door with air vents. The cell needs air after the tab comes off.",
    dock: "Option B 3-pin interface at 1.27 mm pitch: pin 1 VBAT_RAW, pin 2 SLED_ID, pin 3 GND",
    note: "CAD assembled height with this sled is 36.60 mm. Store zinc-air aids switched off or with the battery door open.",
  },
  {
    id: "size675",
    name: "Size 675 zinc-air",
    summary: "Larger replaceable cell for longer runtime.",
    chemistry: "Zinc-air, same voltage window as Size 13",
    door: "Hinged door with extra air vents for the larger cell.",
    dock: "Same mechanical and electrical sled interface at 1.27 mm pitch",
    note: "CAD assembled height with this sled is 40.40 mm. Store zinc-air aids switched off or with the battery door open.",
  },
  {
    id: "liion",
    name: "Drop-in Li-ion",
    summary: "Rechargeable module that swaps onto the same dock.",
    chemistry: "Varta CP1254 A4, 70 mAh nominal / 77 mAh typical, charged at 4.30 V. A 120 mAh pouch is also a CAD option.",
    door: "Serviceable cap. Charge pads sit on the bottom dock for overnight magnetic dry-and-charge.",
    dock: "Same mechanical and electrical sled interface at 1.27 mm pitch",
    note: "Estimated CP1254 A4 runtime is about 18.8 h nominal / 20.6 h typical. These figures are datasheet estimates and have not been measured on hardware. Overnight charging uses the magnetic dry-and-charge dock.",
  },
] as const;

export function BatteryExplorer() {
  const [active, setActive] = useState<(typeof SLEDS)[number]["id"]>("size13");
  const sled = SLEDS.find((item) => item.id === active) ?? SLEDS[0];

  return (
    <section className="section" id="power">
      <div className="wrap">
        <div className="section-head">
          <p className="section-kicker">Modular power</p>
          <h2>Three sleds. One shell. No glued battery.</h2>
          <p className="muted">
            The Rev A.3 shell docks a swappable sled on J1 Option B: three flat B.Cu ENIG target
            pads that mate with the CAD side-entry wiping-spring pocket. Swap the power module and
            keep the DSP, radio, microphones, and RIC receiver. Zinc-air stays the first path
            because the cells are sold everywhere hearing aids are sold. The overnight magnetic
            dry-and-charge dock charges the Li-ion sled. Zinc-air aids are stored switched off or
            with the battery door open.
          </p>
        </div>
        <div className="sled-grid">
          <div className="sled-tabs" role="tablist" aria-label="Battery sleds">
            {SLEDS.map((item) => (
              <button
                key={item.id}
                className="sled-tab"
                role="tab"
                aria-selected={item.id === active}
                onClick={() => setActive(item.id)}
              >
                <strong>{item.name}</strong>
                <span>{item.summary}</span>
              </button>
            ))}
          </div>
          <div className="glass panel">
            <div className="sled-stage">
              <SledDiagram id={sled.id} />
            </div>
            <p className="detail-title">{sled.name}</p>
            <ul className="spec-list">
              <li>
                <strong>Chemistry</strong>
                <span>{sled.chemistry}</span>
              </li>
              <li>
                <strong>Service</strong>
                <span>{sled.door}</span>
              </li>
              <li>
                <strong>Interface</strong>
                <span>{sled.dock}</span>
              </li>
            </ul>
            <p className="muted">{sled.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
