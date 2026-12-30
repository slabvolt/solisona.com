import { HardwareScene } from "../components/HardwareScene";
import { Waveform } from "../components/Waveform";
import { Wordmark } from "../components/Wordmark";
import { APP_DEMO_URL, GITHUB, SAFETY_DOC } from "../config";
import { Link } from "../router";

export function HomePage() {
  return (
    <>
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
              Stefan Norval wears Phonak Audéo aids. Those aids come with clinic-locked, paywalled
              pricing. Solisona is the open alternative: customisable, serviceable, and licensed
              AGPL-3.0-or-later.
            </p>
            <p className="status-line">PRE-BENCH RESEARCH · REV A.3</p>
            <div className="cta-row">
              <a
                className="btn btn-primary"
                href={APP_DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Try the app demo
              </a>
              <Link className="btn btn-ghost" href="/hardware">
                Explore hardware
              </Link>
            </div>
            <p className="demo-note">
              The companion app demo runs in the browser simulator. No hardware is required.
            </p>
          </div>
          <div className="hero-stage">
            <HardwareScene />
          </div>
        </div>
        <div className="wrap">
          <Waveform amplitude={0.86} label="Adaptive processing" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="section-kicker">What Solisona is</p>
            <h2>Open hardware for a repairable behind-the-ear aid.</h2>
            <p className="muted">
              Each ear is planned around an ADAU1787 audio DSP and an nRF5340 Bluetooth LE Audio
              radio, a screwed shell, and three interchangeable battery sleds on one dock. The
              project is still pre-bench research. Nothing on the parts list has been ordered.
            </p>
          </div>
          <div className="highlight-grid">
            <Link className="glass highlight-card" href="/hardware">
              <p className="section-kicker">Hardware</p>
              <h3>Rev A.3 board, sleds, and shell</h3>
              <p className="muted">
                Dual-chip architecture, Option B PCB pads aligned with CAD, modular power, and the
                11 mm cardioid beamformer.
              </p>
            </Link>
            <Link className="glass highlight-card" href="/roadmap">
              <p className="section-kicker">Roadmap</p>
              <h3>Bench first, wearable after</h3>
              <p className="muted">
                Teensy 4.1 and nRF5340 firmware targets, current board status, and later unbuilt
                explorations.
              </p>
            </Link>
            <Link className="glass highlight-card" href="/clinics">
              <p className="section-kicker">Clinics</p>
              <h3>For SA audiologists and supporters</h3>
              <p className="muted">
                A shareable page for letters of interest, grant notes, and the regulatory boundary.
              </p>
            </Link>
          </div>
          <div className="glass honest explorer-teaser">
            <p className="section-kicker">Fitting explorer</p>
            <p className="detail-title">Try the 8-band WDRC curves before the full simulator.</p>
            <p className="muted">
              The hardware page carries a teaching audiogram and gain explorer for the planned
              ADAU1787 path. Default MPO is 100 dB SPL, with a 110 dB SPL hard cap. Outputs boot
              muted until CAL_SET. Coupler verification stays mandatory.
            </p>
            <div className="cta-row">
              <Link className="btn btn-primary" href="/hardware#wdrc">
                Open the WDRC explorer
              </Link>
              <a className="btn btn-ghost" href={APP_DEMO_URL} target="_blank" rel="noopener noreferrer">
                Try the full simulator
              </a>
            </div>
          </div>
          <p className="muted source-line">
            Source, CAD, and firmware live at{" "}
            <a href={GITHUB}>github.com/slabvolt/solisona</a>.
          </p>
        </div>
      </section>

      <section className="section" id="safety">
        <div className="wrap">
          <div className="glass safety-block">
            <p className="section-kicker">Ear safety</p>
            <h2>No receiver goes in an ear until the ceiling is measured.</h2>
            <p>
              The hard Maximum Power Output limiter is the last block before the receiver. The
              default ceiling is 100 dB SPL, with a 110 dB SPL hard cap. That ceiling has to be
              measured with the receiver in an IEC 711 ear simulator and shown to stay below the
              limit chosen for the fitting. Repeat the measurement after any change to gain, the
              limiter, the receiver, or the output wiring.
            </p>
            <p className="muted">
              Solisona is not a certified medical device. Nothing here is a diagnosis, a
              prescription, or a substitute for an audiologist. The fitting still depends on a real
              audiogram. No IP or ingress rating is claimed.
            </p>
            <a href={SAFETY_DOC}>Read SAFETY.md on GitHub</a>
          </div>
        </div>
      </section>
    </>
  );
}
