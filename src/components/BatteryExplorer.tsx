import { useMemo, useState } from "react";
import { SledDiagram } from "./SledDiagram";

const HA_MW = 11.7;
const STREAM_MW = 27.8;
const WEAR_HOURS = 12;
const BAR_MAX_H = 60;

const SLEDS = [
  {
    id: "size13",
    name: "Size 13 zinc-air",
    summary: "Everyday replaceable cell. No charging downtime.",
    chemistry: "Zinc-air, about 1.45 V down toward 0.9 V",
    door: "Hinged door with air vents. The cell needs air after the tab comes off.",
    dock: "J1 Option B: 1.27 mm pitch flat B.Cu ENIG target pads mating with the CAD side-entry wiping-spring pocket. Signals are VBAT_IN/VBUS, SLED_ID, and GND. Pin order is not locked on this page.",
    baselineH: 30,
    usableNote: "About 336 mWh usable. Optimised hearing-aid estimate about 30 h.",
    note: "CAD assembled height with this sled is 36.60 mm. Store zinc-air aids switched off or with the battery door open. Long BLE Audio streaming is a poor match for zinc-air voltage sag.",
  },
  {
    id: "size675",
    name: "Size 675 zinc-air",
    summary: "Larger replaceable cell for longer runtime.",
    chemistry: "Zinc-air, same voltage window as Size 13",
    door: "Hinged door with extra air vents for the larger cell.",
    dock: "Same J1 Option B wiping-spring pocket at 1.27 mm pitch. Signals are VBAT_IN/VBUS, SLED_ID, and GND.",
    baselineH: 60,
    usableNote: "About twice the Size 13 capacity. Optimised hearing-aid estimate about 60 h.",
    note: "CAD assembled height with this sled is 40.40 mm. Store zinc-air aids switched off or with the battery door open. Long BLE Audio streaming is a poor match for zinc-air voltage sag.",
  },
  {
    id: "liion",
    name: "Drop-in Li-ion",
    summary: "Rechargeable module that swaps onto the same dock.",
    chemistry: "Varta CP1254 A4, 70 mAh nominal / 77 mAh typical, charged at 4.30 V.",
    door: "Serviceable cap. Charge pads sit on the bottom dock for overnight magnetic dry-and-charge.",
    dock: "Same J1 Option B wiping-spring pocket at 1.27 mm pitch. Signals are VBAT_IN/VBUS, SLED_ID, and GND.",
    baselineH: 18.8,
    typicalH: 20.6,
    usableNote: "Estimated optimised baseline runtime about 18.8 h nominal / 20.6 h typical, without heavy streaming.",
    note: "These figures are datasheet estimates and have not been measured on hardware. Overnight charging uses the two-ear magnetic dry-and-charge dock, 88 x 58 x 30.8 mm, with a removable silica-gel cartridge.",
  },
] as const;

function mixedPowerMw(streamHours: number): number {
  const duty = Math.min(Math.max(streamHours, 0), WEAR_HOURS) / WEAR_HOURS;
  return HA_MW * (1 - duty) + STREAM_MW * duty;
}

function runtimeHours(baselineH: number, streamHours: number): number {
  return baselineH * (HA_MW / mixedPowerMw(streamHours));
}

export function BatteryExplorer() {
  const [active, setActive] = useState<(typeof SLEDS)[number]["id"]>("size13");
  const [streamHours, setStreamHours] = useState(0);
  const sled = SLEDS.find((item) => item.id === active) ?? SLEDS[0];

  const runtimes = useMemo(
    () =>
      SLEDS.map((item) => ({
        id: item.id,
        name: item.name,
        hours: runtimeHours(item.baselineH, streamHours),
        typical: "typicalH" in item ? runtimeHours(item.typicalH, streamHours) : null,
      })),
    [streamHours],
  );

  return (
    <section className="section" id="power">
      <div className="wrap">
        <div className="section-head section-head-split">
          <div>
            <p className="section-kicker">Modular power</p>
            <h2>Three sleds. One shell. No glued battery.</h2>
          </div>
          <p className="muted">
            The Rev A.3 shell docks a swappable sled on J1 Option B: three flat B.Cu ENIG target
            pads that mate with the CAD side-entry wiping-spring pocket. The pad signals are
            VBAT_IN/VBUS, SLED_ID, and GND. Swap the power module and keep the DSP, radio,
            microphones, and RIC receiver. Zinc-air stays the first path because the cells are
            sold everywhere hearing aids are sold. The overnight magnetic dry-and-charge dock
            charges the Li-ion sled. Zinc-air aids are stored switched off or with the battery
            door open.
          </p>
        </div>

        <div className="instrument panel">
          <div className="sled-grid">
            <div className="sled-tabs" role="group" aria-label="Battery sleds">
              {SLEDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="sled-tab"
                  aria-pressed={item.id === active}
                  onClick={() => setActive(item.id)}
                >
                  <strong>{item.name}</strong>
                  <span>{item.summary}</span>
                </button>
              ))}
            </div>
            <div>
              <div className="sled-stage">
                <div className="sled-swap is-entering" key={sled.id}>
                  <SledDiagram id={sled.id} />
                </div>
              </div>
              <p className="sled-caption">VBAT_IN/VBUS, SLED_ID, GND · 1.27 mm pitch, Option B</p>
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
                <li>
                  <strong>Runtime</strong>
                  <span>
                    {runtimeHours(sled.baselineH, streamHours).toFixed(1)} h
                    {"typicalH" in sled
                      ? ` nominal / ${runtimeHours(sled.typicalH, streamHours).toFixed(1)} h typical`
                      : ""}{" "}
                    at {streamHours.toFixed(1)} h/day BLE Audio. {sled.usableNote}
                  </span>
                </li>
              </ul>
              <p className="muted">{sled.note}</p>
            </div>
          </div>

          <div className="stream-panel">
            <label className="stream-label" htmlFor="ble-stream-hours">
              BLE Audio streaming
              <strong>{streamHours.toFixed(1)} h/day</strong>
            </label>
            <input
              id="ble-stream-hours"
              className="angle-slider"
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={streamHours}
              onChange={(event) => setStreamHours(Number(event.target.value))}
            />
            <div className="stream-ends">
              <span>0 h</span>
              <span>6 h</span>
            </div>
            <p className="muted">
              Mix is hours of calls or music in a 12 h wear day. Runtime figures are datasheet
              estimates from the optimised power budget. They have not been measured on hardware.
            </p>
            <table className="runtime-table">
              <thead>
                <tr>
                  <th>Sled</th>
                  <th className="num">Runtime</th>
                </tr>
              </thead>
              <tbody>
                {runtimes.map((item) => (
                  <tr key={item.id} className={item.id === active ? "is-selected" : undefined}>
                    <td>
                      {item.name}
                      {item.id === active ? " (selected)" : ""}
                      <span className="runtime-bar" aria-hidden="true">
                        <span style={{ width: `${Math.min(100, (item.hours / BAR_MAX_H) * 100)}%` }} />
                      </span>
                    </td>
                    <td className="num">
                      {item.hours.toFixed(1)} h
                      {item.typical !== null ? ` / ${item.typical.toFixed(1)} h` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
