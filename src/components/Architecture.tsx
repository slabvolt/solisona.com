import { useState } from "react";

const CHAIN = [
  {
    id: "mics",
    title: "Dual mics",
    meta: "IM73A135",
    body: "Each ear uses two analog MEMS microphones, front and rear, AC-coupled into the ADAU1787. Raw recording taps the signal after the 100 Hz high-pass, before beamforming.",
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
    id: "mpo",
    title: "Hard MPO limiter",
    meta: "Last stage",
    body: "The brick-wall ceiling is the last block before the receiver. Streamed call or music audio is mixed in before this limiter, so it hits the same ceiling. The ceiling is not valid until it is measured on an IEC 711 coupler.",
  },
  {
    id: "ric",
    title: "Differential RIC",
    meta: "RAB-32257",
    body: "Rev A.2 drives the Knowles receiver on RIC_P and RIC_N. Neither leg is grounded. The receiver and cable unplug from a 2-pin connector so a failed RIC does not scrap the aid.",
  },
] as const;

const CHIPS = [
  {
    id: "dsp",
    title: "ADAU1787",
    meta: "Audio DSP and codec",
    body: "Runs the live hearing path at the Stage 2 target of 48 kHz. FastDSP is the planned home for low-latency filtering, mixing, and limiting. The SigmaDSP core is the planned home for the filterbank, WDRC, and feedback control. The hearing path target is under 6 to 8 ms from mic to receiver.",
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
    body: "Handles binaural left and right sync, BLE GATT companion control, and the path for later LE Audio streaming and calls. Raw audio can leave on a separate uncompressed path. The radio can sleep between events so the zinc-air cell is not paying for Bluetooth the whole time.",
    specs: [
      ["Role", "Radio, companion control, binaural sync, raw audio"],
      ["Link", "I2C and I2S to the ADAU1787, BLE to the phone"],
      ["Safety", "Can assert DSP power-down and enter SafeMute on a fault"],
    ],
  },
] as const;

export function Architecture() {
  const [stage, setStage] = useState<(typeof CHAIN)[number]["id"]>("beam");
  const [chip, setChip] = useState<(typeof CHIPS)[number]["id"]>("dsp");
  const stageDetail = CHAIN.find((item) => item.id === stage) ?? CHAIN[0];
  const chipDetail = CHIPS.find((item) => item.id === chip) ?? CHIPS[0];

  return (
    <section className="section" id="architecture">
      <div className="wrap">
        <div className="section-head">
          <p className="section-kicker">Dual-chip architecture</p>
          <h2>One chip owns the sound. The other owns the radio.</h2>
          <p className="muted">
            Stage 2 Rev A.2 puts an ADAU1787 and an nRF5340 on a 24.0 by 11.0 mm, 6-layer HDI board.
            The schematic passed KiCad ERC with 0 errors. Routing is still partial: 48 connections
            remain open, so this is not a board you can order yet.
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
            />
          </div>
          <figcaption className="render-note">
            Exploded concept render. The board, spine, and sled separate for repair. Routing on the real Rev A.2 board is still unfinished.
          </figcaption>
        </figure>
        <div className="arch-grid">
          <div className="glass panel">
            <div className="chip-row">
              {CHIPS.map((item) => (
                <button
                  key={item.id}
                  className="chip-btn"
                  aria-pressed={item.id === chip}
                  onClick={() => setChip(item.id)}
                >
                  {item.title}
                  <small>{item.meta}</small>
                </button>
              ))}
            </div>
            <p className="section-kicker">DSP signal chain</p>
            <ol className="chain">
              {CHAIN.map((item) => (
                <li key={item.id}>
                  <button aria-pressed={item.id === stage} onClick={() => setStage(item.id)}>
                    {item.title}
                    <small>{item.meta}</small>
                  </button>
                </li>
              ))}
            </ol>
            <p className="detail-title">{stageDetail.title}</p>
            <p className="muted">{stageDetail.body}</p>
          </div>
          <div className="glass panel">
            <p className="section-kicker">Selected chip</p>
            <p className="detail-title">{chipDetail.title}</p>
            <p className="muted">{chipDetail.body}</p>
            <ul className="spec-list">
              {chipDetail.specs.map(([label, value]) => (
                <li key={label}>
                  <strong>{label}</strong>
                  <span>{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
