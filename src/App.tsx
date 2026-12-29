import { Architecture } from "./components/Architecture";
import { BatteryExplorer } from "./components/BatteryExplorer";
import { Beamformer } from "./components/Beamformer";
import { HardwareScene } from "./components/HardwareScene";
import { Waveform } from "./components/Waveform";
import { Wordmark } from "./components/Wordmark";

const GITHUB = "https://github.com/slabvolt/solisona";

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
              <p className="status-line">PRE-BENCH RESEARCH · REV A.2</p>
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
                Dates are not set. Nothing on the parts list has been ordered. The firmware has
                compiled. It has not run on a Teensy yet.
              </p>
            </div>
            <div className="road-grid">
              <article className="glass road-card">
                <p className="section-kicker">Stage 1</p>
                <h3>Bench prototype</h3>
                <p className="muted">
                  Teensy 4.1 and Audio Shield firmware with 8-band WDRC, lock-free state handoff,
                  and live Web Serial control. The Stage 1 companion PWA talks Web Serial and BLE,
                  and it carries WDRC and audiogram fitting.
                </p>
                <ul>
                  <li>4x INMP441 mics, two per ear, 11 mm spacing</li>
                  <li>Knowles RAB receivers into an IEC 711 coupler</li>
                  <li>Outputs boot muted until calibration is recorded</li>
                </ul>
              </article>
              <article className="glass road-card">
                <p className="section-kicker">Stage 2</p>
                <h3>Wearable Rev A.2</h3>
                <p className="muted">
                  Custom ADAU1787 and nRF5340 board, ergonomic BTE/RIC shell, and the three battery
                  sleds. OpenSCAD sources and watertight STLs are in the repository.
                </p>
                <ul>
                  <li>6-layer HDI layout, routing still unfinished</li>
                  <li>Differential RIC drive, fixed in Rev A.2</li>
                  <li>Screwed shell, no glue or potting</li>
                </ul>
              </article>
            </div>
            <div className="glass honest">
              <p className="detail-title">Where the work actually stands</p>
              <p className="muted" style={{ marginBottom: 0 }}>
                CAD, schematics, the 48 kHz DSP simulator, and the firmware compile are checked.
                Bench bring-up and IEC 711 coupler testing are next. Power and runtime figures in
                the docs are datasheet estimates. They have not been measured on hardware.
              </p>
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
            <a href={GITHUB}>github.com/slabvolt/solisona</a>.
          </p>
        </div>
      </footer>
    </>
  );
}
