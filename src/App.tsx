import { Architecture } from "./components/Architecture";
import { BatteryExplorer } from "./components/BatteryExplorer";
import { Beamformer } from "./components/Beamformer";
import { HardwareScene } from "./components/HardwareScene";
import { Waveform } from "./components/Waveform";
import { Wordmark } from "./components/Wordmark";

const GITHUB = "https://github.com/slabvolt/solisona";
const INTEREST_ISSUE =
  "https://github.com/slabvolt/solisona/issues/new?title=Audiologist%20%2F%20Clinic%20Interest";
const X_PROFILE = "https://x.com/j4mj4r";

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap header-row">
          <a className="brand" href="#top">
            <span className="brand-mark">
              <Wordmark />
            </span>
            <span className="brand-sub">Open source hearing aid</span>
          </a>
          <nav className="nav" aria-label="Primary">
            <a href="#beamformer">Beamformer</a>
            <a href="#power">Power</a>
            <a href="#architecture">Architecture</a>
            <a href="#roadmap">Roadmap</a>
            <a href="#clinics">Clinics</a>
            <a className="nav-cta" href={GITHUB}>
              GitHub
            </a>
          </nav>
        </div>
      </header>
      <div className="safety-strip">
        <div className="wrap">
          <p>
            <strong>Ear safety.</strong> Measure Maximum Power Output on an IEC 711 ear simulator
            before any in-ear use. Solisona is an open-hardware research project, not a certified
            medical device.
          </p>
        </div>
      </div>

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap hero-grid">
            <div>
              <h1 className="wordmark">
                <Wordmark />
              </h1>
              <p className="kicker">Open source hearing aid</p>
              <hr className="rule" />
              <p className="lede">
                A repairable behind-the-ear hearing aid with the receiver in the canal. The
                schematics, firmware, shell CAD, and fitting tools are public.
              </p>
              <p className="muted">
                Stefan Norval wears Phonak Audéo aids. Those aids come with clinic-locked,
                paywalled pricing. Solisona is the open alternative: customisable, serviceable, and
                licensed AGPL-3.0-or-later.
              </p>
              <p className="status-line">PRE-BENCH RESEARCH · REV A.3</p>
              <div className="cta-row">
                <a className="btn btn-primary" href={GITHUB}>
                  View on GitHub
                </a>
                <a className="btn btn-ghost" href="#architecture">
                  Explore Architecture
                </a>
              </div>
            </div>
            <div className="hero-stage">
              <HardwareScene />
            </div>
          </div>
          <div className="wrap">
            <Waveform amplitude={0.86} label="Adaptive processing" />
          </div>
        </section>

        <Beamformer />
        <BatteryExplorer />
        <Architecture />

        <section className="section" id="roadmap">
          <div className="wrap">
            <div className="section-head">
              <p className="section-kicker">Staged roadmap</p>
              <h2>Bench first. Wearable after the coupler says the ceiling holds.</h2>
              <p className="muted">
                Dates are not set. Nothing on the parts list has been ordered. Two firmware targets
                exist in the repository, and neither has run on physical hardware yet.
              </p>
            </div>
            <div className="road-grid">
              <article className="glass road-card">
                <p className="section-kicker">Stage 1</p>
                <h3>Bench prototype</h3>
                <p className="muted">
                  Teensy 4.1 bench firmware compiles with 8-band WDRC, lock-free state handoff, live
                  Web Serial control, Blend (0x0007), Comfort (0x0008), 3-channel microSD WAV
                  logging, and offline schema_version: 2 JSON profile backup. The Stage 1
                  companion PWA talks Web Serial and BLE, and it carries WDRC and audiogram fitting.
                </p>
                <ul>
                  <li>4x INMP441 mics, two per ear, 11 mm spacing</li>
                  <li>Knowles RAB receivers into an IEC 711 coupler</li>
                  <li>Outputs boot muted until calibration is recorded</li>
                </ul>
              </article>
              <article className="glass road-card">
                <p className="section-kicker">Stage 2</p>
                <h3>Wearable Rev A.3</h3>
                <p className="muted">
                  Custom ADAU1787 and nRF5340 board, sealed BTE/RIC shell with a silicone seam
                  gasket and tap control, and the three battery sleds. The nRF5340 Zephyr/NCS 2.7+
                  control-firmware scaffold is host-tested against stubs. OpenSCAD sources and
                  watertight STLs are in the{" "}
                  <a href={`${GITHUB}/tree/main/cad`}>cad/</a> tree.
                </p>
                <ul>
                  <li>
                    24.0 x 11.0 mm 6-layer HDI PCB, 87.3% routed (214/245), 31 open connections, 0
                    DRC violations, not ready to order
                  </li>
                  <li>Differential RIC drive, fixed in Rev A.2</li>
                  <li>Sealed shell with silicone seam gasket, no rocker, tap control</li>
                  <li>Two-ear magnetic dry-and-charge dock with removable silica-gel cartridge</li>
                </ul>
              </article>
            </div>
            <div className="glass honest">
              <p className="detail-title">Where the work actually stands</p>
              <p className="muted">
                Teensy 4.1 bench firmware compiles, including Blend 0x0007, Comfort 0x0008,
                3-channel microSD WAV logging, and offline schema_version: 2 JSON profile backup.
                The nRF5340 Zephyr/NCS 2.7+ control-firmware scaffold is host-tested against stubs
                (272 host checks, signed MCUboot A/B updates, LE Secure Connections, SafeMute,
                software BMI270 tap detector) and has not yet been built with a real NCS SDK tree.
                Neither firmware target has run on physical hardware yet, and the ADAU1787 boot
                image is still a placeholder.
              </p>
              <p className="muted" style={{ marginBottom: 0 }}>
                CAD, schematics, and the 48 kHz DSP simulator are checked. Bench bring-up and IEC
                711 coupler testing are next. Power and runtime figures in the docs are datasheet
                estimates. They have not been measured on hardware. See{" "}
                <a href={`${GITHUB}/blob/main/ROADMAP.md`}>ROADMAP.md</a>, the{" "}
                <a href={`${GITHUB}/tree/main/firmware/nrf5340-wearable`}>
                  nRF5340 wearable firmware
                </a>
                , and the <a href={GITHUB}>repository</a>.
              </p>
            </div>
            <div className="glass honest">
              <p className="detail-title">Future unbuilt explorations</p>
              <p className="muted" style={{ marginBottom: 0 }}>
                These notes sit outside the current build. A firmware-only BLE locator with a safe
                chirp, a kid-friendly edition with a screw-locked battery sled, and an
                investigational dual-IMU fall and hard-impact alert. The IMU alert is an assistive
                investigation, separate from clinical concussion measurement.
              </p>
            </div>
          </div>
        </section>

        <section className="section" id="clinics">
          <div className="wrap">
            <div className="section-head">
              <p className="section-kicker">South Africa</p>
              <h2>For SA audiologists, clinics, and early supporters</h2>
              <p className="muted">
                South African audiologists, hearing clinics, university audiology departments, and
                early supporters can register interest for pilot feedback, later clinical evaluation
                partnerships once hardware is verified, or letters of support.
              </p>
            </div>
            <div className="clinic-grid">
              <div className="glass clinic-card">
                <h3>Get in touch</h3>
                <p className="muted">
                  This site has no contact form and no published email address. Open a GitHub issue
                  on the hardware repository, or write to Stefan Norval on X.
                </p>
                <div className="cta-row">
                  <a className="btn btn-primary" href={INTEREST_ISSUE}>
                    Register interest on GitHub
                  </a>
                  <a className="btn btn-ghost" href={X_PROFILE}>
                    Write to @j4mj4r on X
                  </a>
                </div>
              </div>
              <div className="glass clinic-card">
                <h3>Scope and regulation</h3>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Solisona is an open-source research project at pre-bench stage. It is not a
                  certified or SAHPRA-registered medical device. Any future clinical deployment
                  requires formal regulatory and ISO 13485 compliance.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="safety">
          <div className="wrap">
            <div className="glass safety-block">
              <p className="section-kicker">Ear safety</p>
              <h2>No receiver goes in an ear until the ceiling is measured.</h2>
              <p>
                The hard Maximum Power Output limiter is the last block before the receiver. That
                ceiling has to be measured with the receiver in an IEC 711 ear simulator and shown
                to stay below the limit chosen for the fitting. Repeat the measurement after any
                change to gain, the limiter, the receiver, or the output wiring.
              </p>
              <p className="muted">
                Solisona is not a certified medical device. Nothing here is a diagnosis, a
                prescription, or a substitute for an audiologist. The fitting still depends on a
                real audiogram.
              </p>
              <a href={`${GITHUB}/blob/main/SAFETY.md`}>Read SAFETY.md on GitHub</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-wordmark">
            <Wordmark />
          </div>
          <div className="pillars">
            <div className="pillar">
              <strong>Open source</strong>
              <span>AGPL-3.0-or-later</span>
            </div>
            <div className="pillar">
              <strong>Modular</strong>
              <span>Interchangeable sleds</span>
            </div>
            <div className="pillar">
              <strong>Repairable</strong>
              <span>Screwed shell and open BOM</span>
            </div>
            <div className="pillar">
              <strong>Ear safety</strong>
              <span>IEC 711 coupler verified before use</span>
            </div>
          </div>
          <p className="footer-note">
            Solisona. Open-source, repairable personal audio hardware. Source at{" "}
            <a href={GITHUB}>github.com/slabvolt/solisona</a>. Shell CAD is in{" "}
            <a href={`${GITHUB}/tree/main/cad`}>cad/</a>.
          </p>
        </div>
      </footer>
    </>
  );
}
