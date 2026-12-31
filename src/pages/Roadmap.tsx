import { APP_DEMO_URL, CAD_TREE, GITHUB, NRF_FIRMWARE, ROADMAP_DOC } from "../config";

export function RoadmapPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="section-kicker">Staged roadmap</p>
          <h1>Bench first. Wearable after the coupler says the ceiling holds.</h1>
          <p className="lede">
            Dates are not set. Nothing on the parts list has been ordered. Two firmware targets
            exist in the repository, and neither has run on physical hardware yet.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <ol className="road-timeline">
            <li className="road-row">
              <div className="road-stage">
                <p className="section-kicker">Stage 1</p>
                <h2>Bench prototype</h2>
              </div>
              <div className="road-card">
                <p className="muted">
                  Teensy 4.1 bench firmware compiles with 8-band WDRC, lock-free state handoff, live
                  Web Serial control, Blend (0x0007), Comfort (0x0008), 3-channel microSD WAV
                  logging, and offline schema_version: 2 JSON profile backup. The Stage 1 companion
                  PWA talks Web Serial and BLE, and it carries WDRC and audiogram fitting.
                </p>
                <ul>
                  <li>4x INMP441 mics, two per ear, 11 mm spacing</li>
                  <li>Knowles RAB receivers into an IEC 711 coupler</li>
                  <li>Outputs boot muted until calibration is recorded</li>
                </ul>
              </div>
            </li>
            <li className="road-row">
              <div className="road-stage">
                <p className="section-kicker">Stage 2</p>
                <h2>Wearable Rev A.3</h2>
              </div>
              <div className="road-card">
                <p className="muted">
                  Custom ADAU1787 and nRF5340 board, sealed BTE/RIC shell with a silicone seam gasket
                  and tap control, and the three battery sleds. OpenSCAD sources and watertight STLs
                  are in the <a href={CAD_TREE}>cad/</a> tree.
                </p>
                <ul>
                  <li>
                    24.0 x 11.0 mm 6-layer HDI PCB, 81.6% routed (200/245), 45 open connections, 0
                    DRC violations, not ready to order
                  </li>
                  <li>J1 Option B pads and relocated H2 now align with CAD</li>
                  <li>Differential RIC drive, fixed in Rev A.2</li>
                  <li>Two-ear magnetic dry-and-charge dock with removable silica-gel cartridge</li>
                </ul>
              </div>
            </li>
            <li className="road-row">
              <div className="road-stage">
                <p className="section-kicker">Stage 3</p>
                <h2>Later wearable work</h2>
              </div>
              <div className="road-card">
                <p className="muted">
                  After the coupler ceiling is measured, later work covers LE Audio on the nRF5340,
                  phone fitting, and measured power figures. Those items are not started on hardware.
                </p>
                <ul>
                  <li>Finish the remaining 45 PCB connections</li>
                  <li>Bring up the ADAU1787 DSP program, still a placeholder boot image</li>
                  <li>Measure IEC 711 MPO before any in-ear use</li>
                </ul>
              </div>
            </li>
          </ol>

          <div className="firmware-split">
            <div>
              <p className="detail-title">Teensy 4.1</p>
              <p className="muted">
                Teensy 4.1 bench firmware compiles, including Blend 0x0007, Comfort 0x0008, 3-channel
                microSD WAV logging, and offline schema_version: 2 JSON profile backup.
              </p>
            </div>
            <div>
              <p className="detail-title">nRF5340</p>
              <p className="muted">
                The nRF5340 Zephyr/NCS 2.7+ control-firmware scaffold is host-tested against stubs (272 host
                checks, signed MCUboot A/B updates, LE Secure Connections, SafeMute, software BMI270
                tap detector) and has not yet been built with a real NCS SDK tree.
              </p>
            </div>
          </div>
          <p className="muted">
            Neither firmware target has run on physical hardware yet, and the ADAU1787 boot image is still a
            placeholder.
          </p>
          <p className="muted">
            CAD, schematics, and the 48 kHz DSP simulator are checked. Bench bring-up and IEC 711
            coupler testing are next. Power and runtime figures in the docs are datasheet
            estimates. They have not been measured on hardware. The companion app demo is live at{" "}
            <a href={APP_DEMO_URL} target="_blank" rel="noopener noreferrer">
              app.solisona.com
            </a>{" "}
            and runs in browser simulator mode.
          </p>

          <div className="honest">
            <p className="detail-title">Future unbuilt explorations</p>
            <p className="muted">
              These notes sit outside the current build. A firmware-only BLE locator with a safe
              chirp, a kid-friendly edition with a screw-locked battery sled, and an investigational
              dual-IMU fall and hard-impact alert. The IMU alert is an assistive investigation,
              separate from clinical concussion measurement.
            </p>
            <p className="muted">
              See <a href={ROADMAP_DOC}>ROADMAP.md</a>, the <a href={CAD_TREE}>cad/</a> tree, the{" "}
              <a href={NRF_FIRMWARE}>nRF5340 wearable firmware</a>, and the{" "}
              <a href={GITHUB}>repository</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
