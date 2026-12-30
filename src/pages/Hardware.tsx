import { Architecture } from "../components/Architecture";
import { BatteryExplorer } from "../components/BatteryExplorer";
import { Beamformer } from "../components/Beamformer";
import { HardwareScene } from "../components/HardwareScene";
import { WdrcExplorer } from "../components/WdrcExplorer";
import { APP_DEMO_URL, CAD_TREE, HARDWARE_DOC } from "../config";
import { Link } from "../router";

export function HardwarePage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="section-kicker">Rev A.3 wearable</p>
          <h1>Hardware that can be opened, swapped, and repaired.</h1>
          <p className="lede">
            The Stage 2 design is a dual-chip BTE/RIC aid with a sealed shell, three battery sleds,
            and a two-ear dry-and-charge dock. The board is a WIP prototype. It is not ready to
            order.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="page-scene">
            <HardwareScene />
          </div>
        </div>
      </section>

      <section className="section" id="pcb">
        <div className="wrap">
          <div className="section-head">
            <p className="section-kicker">Rev A.3 Option B PCB</p>
            <h2>PCB and CAD now share the same J1 and H2 positions.</h2>
            <p className="muted">
              J1 Option B uses three flat B.Cu ENIG target pads that mate with the CAD side-entry
              wiping-spring pocket. Relocated H2 now aligns with the shell pin. All six U6
              schematic-parity net conflicts are fixed, so the optional parity check reports 0 net
              conflicts. The assembly BOM CSV is in place, and audit_release.py reports 0 errors
              and 0 warnings. ERC and DRC hold 0 errors and 0 warnings.
            </p>
          </div>
          <div className="stat-grid">
            <article className="glass stat-card">
              <p className="section-kicker">Routing</p>
              <p className="stat-value">200/245</p>
              <p className="muted">81.6% routed, 45 open connections after J1 and H2 moved and 12 parts were displaced.</p>
            </article>
            <article className="glass stat-card">
              <p className="section-kicker">Board</p>
              <p className="stat-value">24.0 x 11.0 mm</p>
              <p className="muted">6-layer HDI. Still a WIP prototype board, not ready to order.</p>
            </article>
            <article className="glass stat-card">
              <p className="section-kicker">Checks</p>
              <p className="stat-value">0 / 0</p>
              <p className="muted">ERC and DRC errors and warnings. U6 net conflicts: 0.</p>
            </article>
          </div>
          <p className="muted">
            Full notes are in the{" "}
            <a href={HARDWARE_DOC}>hardware document</a> and the{" "}
            <a href={CAD_TREE}>cad/</a> tree. The PCB still carries SW1 and has no BMI270, while
            the sealed shell and nRF5340 scaffold expect tap control. Treat tap control as
            unimplemented on hardware until those agree.
          </p>
        </div>
      </section>

      <Architecture />
      <WdrcExplorer />
      <BatteryExplorer />

      <section className="section" id="dock">
        <div className="wrap">
          <div className="section-head">
            <p className="section-kicker">Dry-and-charge dock</p>
            <h2>Two aids, one overnight dock.</h2>
            <p className="muted">
              The Rev A.3 CAD includes a two-ear magnetic dry-and-charge dock, 88 x 58 x 30.8 mm,
              with a removable silica-gel cartridge. Zinc-air aids are stored switched off or with
              the battery door open. The dock has not been printed or electrically tested. No IP
              or ingress rating is claimed for the assembled aid.
            </p>
          </div>
        </div>
      </section>

      <Beamformer />

      <section className="section" id="shell">
        <div className="wrap">
          <div className="glass honest">
            <p className="detail-title">Sealed shell</p>
            <p className="muted" style={{ marginBottom: 0 }}>
              The Rev A.3 shell is a sealed zero-rocker enclosure, screwed, with a silicone seam
              gasket. The exploded and titanium-spine images on this page are studio concept
              renders, not photographs of a built aid. Shell CAD is in <a href={CAD_TREE}>cad/</a>.
              No IP or ingress rating is claimed. Try the fitting curves in the{" "}
              <Link href="/hardware#wdrc">WDRC explorer</Link> or the full browser simulator at{" "}
              <a href={APP_DEMO_URL} target="_blank" rel="noopener noreferrer">
                app.solisona.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
