import { HardwareScene } from "../components/HardwareScene";
import { Waveform } from "../components/Waveform";
import { Wordmark } from "../components/Wordmark";
import { APP_DEMO_URL, GITHUB, SAFETY_DOC } from "../config";
import { useReveal } from "../hooks";
import { Link } from "../router";

export function HomePage() {
  const indexRef = useReveal<HTMLElement>();
  const fittingRef = useReveal<HTMLDivElement>();

  return (
    <>
      <section className="hero hero-enter" id="top">
        <div className="wrap">
          <div className="hero-intro">
            <h1 className="wordmark">
              <Wordmark />
            </h1>
            <div className="hero-copy">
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
          </div>
          <div className="hero-stage">
            <HardwareScene priority />
          </div>
        </div>
        <div className="wrap">
          <Waveform amplitude={0.86} label="Adaptive processing" interactive />
        </div>
      </section>

      <section className="section" ref={indexRef}>
        <div className="wrap">
          <div className="section-head">
            <h2>Open hardware for a repairable behind-the-ear aid.</h2>
            <p className="muted">
              Each ear is planned around an ADAU1787 audio DSP and an nRF5340 Bluetooth LE Audio
              radio, a screwed shell, and three interchangeable battery sleds on one dock. The
              project is still pre-bench research. Nothing on the parts list has been ordered.
            </p>
          </div>
          <div className="index-layout">
            <Link className="index-feature" href="/hardware">
              <figure className="hero-hardware">
                <div className="studio-frame diagram-frame">
                  <img
                    src="/images/solisona-modular-stack.png"
                    alt="Isometric conceptual 3-layer stack showing the acoustic front-end, 6-layer DSP and BLE core, and modular power sled"
                    width={1600}
                    height={1100}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="render-note">
                  Conceptual 3-layer stack for the Rev A.3 board, sleds, and shell. Not a built unit.
                </figcaption>
              </figure>
              <h3>Rev A.3 board, sleds, and shell</h3>
              <p className="muted">
                Dual-chip architecture, Option B PCB pads aligned with CAD, modular power, and the
                11 mm cardioid beamformer.
              </p>
            </Link>
            <div className="index-side">
              <Link className="index-row" href="/roadmap">
                <h3>Bench first, wearable after</h3>
                <p className="muted">
                  Teensy 4.1 and nRF5340 firmware targets, current board status, and later unbuilt
                  explorations.
                </p>
              </Link>
              <Link className="index-row" href="/clinics">
                <h3>For SA audiologists and supporters</h3>
                <p className="muted">
                  Register interest in pilot feedback, review the teaching fitting curves, or try
                  the browser simulator.
                </p>
              </Link>
            </div>
          </div>
          <div className="split-action explorer-teaser" ref={fittingRef}>
            <div>
              <h2>Try the 8-band WDRC curves before the full simulator.</h2>
            </div>
            <div>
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
          </div>
          <p className="muted source-line">
            Source, CAD, and firmware live at{" "}
            <a href={GITHUB}>github.com/slabvolt/solisona</a>.
          </p>
        </div>
      </section>

      <section className="safety-band" id="safety">
        <div className="wrap">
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
      </section>
    </>
  );
}
