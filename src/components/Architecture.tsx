import { useState } from "react";
import { useDetailFade } from "../hooks";

const CHAIN = [
  {
    id: "mics",
    title: "Dual mics",
    meta: "IM73A135",
    body: "Each ear uses two analog MEMS microphones, front and rear, AC-coupled into the ADAU1787. Raw recording taps the signal after the 100 Hz high-pass, before beamforming. Diagnostic WAV recording can also capture the post-MPO speaker feed alongside that raw mic tap.",
  },
  {
    id: "beam",
    title: "11 mm cardioid",
    meta: "Beamformer",
    body: "The CAD locks the mic ports at 11.00 mm centre to centre. Cardioid mode delays the rear microphone by about 32 microseconds and subtracts it from the front microphone.",
  },
  {
    id: "wdrc",
    title: "8-band WDRC",
    meta: "250 Hz to 8 kHz",
    body: "Eight bands follow the audiogram centres. Soft speech gets more gain, loud sound gets less. Fitting targets come from an open NAL-NL2-inspired rule, not licensed NAL-NL2.",
  },
  {
    id: "notch",
    title: "Feedback notch",
    meta: "Adaptive",
    body: "A narrowband howl detector drops an adaptive notch when leakage from the receiver starts to whistle. The shell keeps the mic path and the RIC path apart.",
  },
  {
    id: "comfort",
    title: "Comfort DSP",
    meta: "0x0008",
    body: "Comfort processing covers dual-mic wind reduction, an own-voice low-shelf, and a pre-MPO pink or brown noise masker. Those blocks sit before the calibrated MPO limiter.",
  },
  {
    id: "blend",
    title: "Mic/Stream Blend",
    meta: "0x0007",
    body: "Blend mixes live microphones with streamed call or music audio. Ambient Only, Blend, and Stream Focus all feed the same calibrated MPO limiter.",
  },
  {
    id: "mpo",
    title: "Hard MPO limiter",
    meta: "Last stage",
    body: "The brick-wall ceiling is the last block before the receiver. The default is 100 dB SPL, with a 110 dB SPL hard cap. Outputs boot muted. Streamed call or music audio is mixed in before this limiter, so it hits the same ceiling. The ceiling is valid only after it is measured on an IEC 711 coupler.",
  },
  {
    id: "ric",
    title: "Differential RIC",
    meta: "RAB-32257",
    body: "The Knowles receiver is driven on RIC_P and RIC_N. Neither leg is grounded. That differential drive was fixed in Rev A.2 and remains on Rev A.3. The receiver and cable unplug from a 2-pin connector so a failed RIC does not scrap the aid.",
  },
] as const;

const CHIPS = [
  {
    id: "dsp",
    title: "ADAU1787",
    meta: "Audio DSP and codec",
    body: "Runs the live hearing path at the Stage 2 target of 48 kHz. FastDSP is the planned home for low-latency filtering, mixing, and limiting. The SigmaDSP core is the planned home for the filterbank, WDRC, and feedback control. The hearing path target is under 6 to 8 ms from mic to receiver. The ADAU1787 DSP program is still pending, and the boot image is a placeholder.",
    specs: [
      ["Role", "Live audio path, dual mics in, differential RIC out"],
      ["Clock", "24.576 MHz crystal, host-booted by the nRF5340 over I2C"],
      ["Safety", "DSP_PD_N can force SafeMute. The hard MPO limiter stays last."],
    ],
  },
  {
    id: "ble",
    title: "nRF5340",
    meta: "Bluetooth LE Audio SoC",
    body: "The Zephyr/NCS 2.7+ control-firmware scaffold covers I2C/SPI loading of the ADAU1787, SafeMute, and signed MCUboot A/B updates. It is host-tested against stubs and has not yet been built with a real NCS SDK tree. The radio still handles binaural left and right sync, BLE GATT companion control, and the path for later LE Audio streaming and calls.",
    specs: [
      ["Role", "Radio, companion control, binaural sync, raw audio"],
      ["Link", "I2C or SPI loading of the ADAU1787, I2S audio, BLE to the phone"],
      ["Safety", "SafeMute on a fault, signed MCUboot A/B updates"],
    ],
  },
] as const;

export function Architecture() {
  const [stage, setStage] = useState<(typeof CHAIN)[number]["id"]>("beam");
  const [chip, setChip] = useState<(typeof CHIPS)[number]["id"]>("dsp");
  const stageRef = useDetailFade<HTMLDivElement>(stage);
  const chipRef = useDetailFade<HTMLDivElement>(chip);

  return (
    <section className="section" id="architecture">
      <div className="wrap">
        <div className="section-head section-head-split">
          <div>
            <p className="section-kicker">Dual-chip architecture</p>
            <h2>One chip owns the sound. The other owns the radio.</h2>
          </div>
          <p className="muted">
            Stage 2 Rev A.3 puts an ADAU1787 and an nRF5340 on a 24.0 x 11.0 mm, 6-layer HDI board.
            ERC and DRC report 0 errors and 0 warnings. Routing is 81.6% complete (200/245), with
            45 connections still open after the J1 and H2 realignment, so this board is not ready
            to order.
          </p>
        </div>
        <figure className="arch-render">
          <div className="studio-frame exploded-render">
            <img
              src="/images/c3-exploded.jpg"
              alt="Exploded concept render of the translucent shell, dual-chip board, titanium spine, and detachable battery sled"
              width={1152}
              height={864}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="render-note">
            Exploded concept render. The board, spine, and sled separate for repair. Routing on the
            real Rev A.3 board is 81.6% complete, with 45 connections still open.
          </figcaption>
        </figure>
        <ol className="chain">
          {CHAIN.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.id === stage}
                aria-controls="stage-detail"
                onClick={() => setStage(item.id)}
              >
                {item.title}
                <small>
                  {String(index + 1).padStart(2, "0")} · {item.meta}
                </small>
              </button>
            </li>
          ))}
        </ol>
        <div className="arch-detail">
          <div className="glass panel" id="stage-detail" ref={stageRef}>
            <p className="section-kicker">DSP signal chain</p>
            <div className="detail-stack">
              {CHAIN.map((item) => {
                const active = item.id === stage;
                return (
                  <div key={item.id} aria-hidden={!active} inert={!active}>
                    <p className="detail-title">{item.title}</p>
                    <p className="muted">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="glass panel" id="chip-detail" ref={chipRef}>
            <p className="section-kicker">Selected chip</p>
            <div className="chip-row">
              {CHIPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={item.id === chip}
                  aria-controls="chip-detail"
                  onClick={() => setChip(item.id)}
                >
                  {item.title}
                  <small>{item.meta}</small>
                </button>
              ))}
            </div>
            <div className="detail-stack">
              {CHIPS.map((item) => {
                const active = item.id === chip;
                return (
                  <div key={item.id} aria-hidden={!active} inert={!active}>
                    <p className="detail-title">{item.title}</p>
                    <p className="muted">{item.body}</p>
                    <ul className="spec-list">
                      {item.specs.map(([label, value]) => (
                        <li key={label}>
                          <strong>{label}</strong>
                          <span>{value}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
