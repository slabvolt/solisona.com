import { useMemo, useState } from "react";
import { APP_DEMO_URL } from "../config";
import { useDetailFade } from "../hooks";
import {
  AUDIOGRAM_FREQS,
  AUDIOGRAM_MAX_DB_HL,
  AUDIOGRAM_MIN_DB_HL,
  DEFAULT_MPO_DB_SPL,
  INPUT_LEVELS,
  MAX_MPO_DB_SPL,
  PRESETS,
  appliedCeiling,
  clampThreshold,
  cloneAudiogram,
  fitEar,
  formatHz,
  gainForLevel,
  outputForLevel,
  type Audiogram,
  type Ear,
} from "../wdrc";

const PRESET_IDS = Object.keys(PRESETS);
const AG_W = 640;
const AG_H = 280;
const FR_W = 640;
const FR_H = 240;
const IO_W = 640;
const IO_H = 260;

function audiogramPath(values: number[], xOf: (i: number) => number, yOf: (db: number) => number): string {
  return values.map((db, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)} ${yOf(db).toFixed(1)}`).join(" ");
}

function FreqLabels() {
  return (
    <div className="chart-html-labels" aria-hidden="true">
      {AUDIOGRAM_FREQS.map((hz) => (
        <span key={hz}>{formatHz(hz)}</span>
      ))}
    </div>
  );
}

export function WdrcExplorer() {
  const [presetId, setPresetId] = useState("mild-hf");
  const [ear, setEar] = useState<Ear>("left");
  const [bandIndex, setBandIndex] = useState(4);
  const [audiogram, setAudiogram] = useState<Audiogram>(() => cloneAudiogram(PRESETS["mild-hf"].audiogram));
  const chartFade = useDetailFade<HTMLDivElement>(`${presetId}-${ear}`);

  const bands = useMemo(() => fitEar(audiogram[ear]), [audiogram, ear]);
  const band = bands[bandIndex] ?? bands[0];
  const ceiling = appliedCeiling(bands, DEFAULT_MPO_DB_SPL);

  const applyPreset = (id: string) => {
    const preset = PRESETS[id];
    if (!preset) return;
    setPresetId(id);
    setAudiogram(cloneAudiogram(preset.audiogram));
  };

  const setThreshold = (index: number, value: number) => {
    setPresetId("custom");
    setAudiogram((current) => {
      const next = cloneAudiogram(current);
      next.name = "custom";
      next[ear][index] = Math.round(clampThreshold(value));
      return next;
    });
  };

  const agM = { l: 52, r: 16, t: 16, b: 36 };
  const agPw = AG_W - agM.l - agM.r;
  const agPh = AG_H - agM.t - agM.b;
  const agX = (i: number) => agM.l + ((i + 0.5) / AUDIOGRAM_FREQS.length) * agPw;
  const agY = (db: number) =>
    agM.t + ((db - AUDIOGRAM_MIN_DB_HL) / (AUDIOGRAM_MAX_DB_HL - AUDIOGRAM_MIN_DB_HL)) * agPh;
  const bandHalf = agPw / AUDIOGRAM_FREQS.length / 2;

  const frM = { l: 52, r: 16, t: 16, b: 36 };
  const frPw = FR_W - frM.l - frM.r;
  const frPh = FR_H - frM.t - frM.b;
  const frX = (i: number) => frM.l + ((i + 0.5) / AUDIOGRAM_FREQS.length) * frPw;
  const frY = (gain: number) => frM.t + frPh - ((gain + 5) / 55) * frPh;

  const ioM = { l: 52, r: 16, t: 16, b: 36 };
  const ioPw = IO_W - ioM.l - ioM.r;
  const ioPh = IO_H - ioM.t - ioM.b;
  const ioX = (v: number) => ioM.l + ((v - 20) / 80) * ioPw;
  const ioY = (v: number) => ioM.t + ioPh - ((v - 20) / 100) * ioPh;

  const ioPath = (() => {
    const pts: string[] = [];
    for (let level = 20; level <= 100; level += 1) {
      pts.push(`${pts.length ? "L" : "M"}${ioX(level).toFixed(1)} ${ioY(outputForLevel(level, band, ceiling)).toFixed(1)}`);
    }
    return pts.join(" ");
  })();

  const curveClass = ["curve-soft", "curve-speech", "curve-loud"] as const;

  return (
    <section className="section" id="wdrc">
      <div className="wrap">
        <div className="section-head section-head-split">
          <div>
            <p className="section-kicker">8-band LR4 WDRC</p>
            <h2>Self-fitting explorer for the planned ADAU1787 path.</h2>
          </div>
          <p className="muted">
            Eight Linkwitz-Riley 4th-order bands sit on the audiogram centres 250 Hz to 8 kHz.
            Soft, speech, and loud curves update as the left or right thresholds change. The gain
            rule is the open NAL-NL2-inspired approximation used by the 48 kHz simulator. It is
            not licensed NAL-NL2 and not a clinical fitting. The ADAU1787 DSP program is still
            pending.
          </p>
        </div>

        <div className="safety-notice" role="note">
          <p>
            <strong>Ear safety.</strong> Default MPO is 100 dB SPL. The firmware hard cap is 110
            dB SPL. Outputs boot muted. ARM is refused until CAL_SET records an IEC 711 coupler
            calibration. Physical IEC 711 ear simulator / coupler verification is mandatory before
            any in-ear use.
          </p>
        </div>

        <div className="explorer-toolbar">
          <div className="seg" role="group" aria-label="Ear">
            {(["left", "right"] as const).map((side) => (
              <button
                key={side}
                type="button"
                aria-pressed={ear === side}
                className={ear === side ? "seg-btn is-active" : "seg-btn"}
                onClick={() => setEar(side)}
              >
                {side === "left" ? "Left ear" : "Right ear"}
              </button>
            ))}
          </div>
          <div className="preset-row" role="group" aria-label="Audiogram preset">
            {PRESET_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className={presetId === id ? "chip-btn is-active" : "chip-btn"}
                aria-pressed={presetId === id}
                onClick={() => applyPreset(id)}
              >
                {PRESETS[id].label}
              </button>
            ))}
            {presetId === "custom" ? (
              <button type="button" className="chip-btn is-active" aria-pressed="true">
                Custom
              </button>
            ) : null}
          </div>
        </div>

        <div className="wdrc-grid" ref={chartFade}>
          <div className="instrument panel">
            <p className="detail-title">Audiogram, {ear} ear</p>
            <svg className="chart" viewBox={`0 0 ${AG_W} ${AG_H}`} role="img" aria-label={`${ear} ear audiogram`}>
              <rect
                className="chart-band"
                x={agX(bandIndex) - bandHalf}
                y={agM.t}
                width={bandHalf * 2}
                height={agPh}
              />
              {[0, 20, 40, 60, 80, 100, 120].map((db) => (
                <g key={db}>
                  <line x1={agM.l} x2={agM.l + agPw} y1={agY(db)} y2={agY(db)} className="chart-grid" />
                  <text x={agM.l - 8} y={agY(db) + 4} textAnchor="end" className="chart-label">
                    {db}
                  </text>
                </g>
              ))}
              {AUDIOGRAM_FREQS.map((hz, i) => (
                <g key={hz}>
                  <line x1={agX(i)} x2={agX(i)} y1={agM.t} y2={agM.t + agPh} className="chart-grid" />
                  <text x={agX(i)} y={AG_H - 10} textAnchor="middle" className="chart-label">
                    {formatHz(hz)}
                  </text>
                </g>
              ))}
              <path
                d={audiogramPath(audiogram.left, agX, agY)}
                className={ear === "left" ? "chart-line-left" : "chart-line-left chart-line-idle"}
              />
              <path
                d={audiogramPath(audiogram.right, agX, agY)}
                className={ear === "right" ? "chart-line-right" : "chart-line-right chart-line-idle"}
              />
              {audiogram[ear].map((db, i) => (
                <circle
                  key={`${ear}-${AUDIOGRAM_FREQS[i]}`}
                  cx={agX(i)}
                  cy={agY(db)}
                  r={i === bandIndex ? 6 : 4.5}
                  className={ear === "left" ? "chart-dot-left" : "chart-dot-right"}
                />
              ))}
            </svg>
            <FreqLabels />
            <div className="band-sliders">
              {AUDIOGRAM_FREQS.map((hz, i) => (
                <label key={hz} className={i === bandIndex ? "band-slider is-active" : "band-slider"}>
                  <span>
                    {formatHz(hz)}
                    <strong>{audiogram[ear][i]} dB HL</strong>
                  </span>
                  <input
                    type="range"
                    min={AUDIOGRAM_MIN_DB_HL}
                    max={AUDIOGRAM_MAX_DB_HL}
                    value={audiogram[ear][i]}
                    aria-label={`${ear} ${formatHz(hz)} threshold`}
                    onFocus={() => setBandIndex(i)}
                    onChange={(event) => {
                      setBandIndex(i);
                      setThreshold(i, Number(event.target.value));
                    }}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="instrument panel">
            <p className="detail-title">Soft / speech / loud gain</p>
            <p className="muted">
              Insertion gain at 50, 65, and 80 dB SPL for the selected ear. Compression ratio
              follows hearing loss and is capped at 3.2 in this research fitter.
            </p>
            <svg className="chart" viewBox={`0 0 ${FR_W} ${FR_H}`} role="img" aria-label="Frequency response at 50, 65, and 80 dB SPL">
              <rect
                className="chart-band"
                x={frX(bandIndex) - frPw / AUDIOGRAM_FREQS.length / 2}
                y={frM.t}
                width={frPw / AUDIOGRAM_FREQS.length}
                height={frPh}
              />
              {[0, 10, 20, 30, 40].map((gain) => (
                <g key={gain}>
                  <line x1={frM.l} x2={frM.l + frPw} y1={frY(gain)} y2={frY(gain)} className="chart-grid" />
                  <text x={frM.l - 8} y={frY(gain) + 4} textAnchor="end" className="chart-label">
                    {gain}
                  </text>
                </g>
              ))}
              {AUDIOGRAM_FREQS.map((hz, i) => (
                <text key={hz} x={frX(i)} y={FR_H - 10} textAnchor="middle" className="chart-label">
                  {formatHz(hz)}
                </text>
              ))}
              {INPUT_LEVELS.map((level, curve) => {
                const d = bands
                  .map((item, i) => `${i === 0 ? "M" : "L"}${frX(i).toFixed(1)} ${frY(gainForLevel(level, item)).toFixed(1)}`)
                  .join(" ");
                return <path key={level} d={d} className={curveClass[curve]} />;
              })}
            </svg>
            <FreqLabels />
            <ul className="legend-row">
              <li>
                <svg viewBox="0 0 28 10" aria-hidden="true">
                  <line x1="0" y1="5" x2="28" y2="5" className="curve-soft" />
                </svg>
                Soft 50 dB SPL
              </li>
              <li>
                <svg viewBox="0 0 28 10" aria-hidden="true">
                  <line x1="0" y1="5" x2="28" y2="5" className="curve-speech" />
                </svg>
                Speech 65 dB SPL
              </li>
              <li>
                <svg viewBox="0 0 28 10" aria-hidden="true">
                  <line x1="0" y1="5" x2="28" y2="5" className="curve-loud" />
                </svg>
                Loud 80 dB SPL
              </li>
            </ul>

            <div className="band-pills" role="group" aria-label="WDRC band">
              {bands.map((item, i) => (
                <button
                  key={item.centreHz}
                  type="button"
                  className={i === bandIndex ? "seg-btn is-active" : "seg-btn"}
                  aria-pressed={i === bandIndex}
                  onClick={() => setBandIndex(i)}
                >
                  {formatHz(item.centreHz)}
                </button>
              ))}
            </div>
            <p className="detail-title">Input-output, {formatHz(band.centreHz)}</p>
            <svg className="chart" viewBox={`0 0 ${IO_W} ${IO_H}`} role="img" aria-label={`Input-output curve for ${formatHz(band.centreHz)}`}>
              {[20, 40, 60, 80, 100, 120].map((tick) => (
                <g key={tick}>
                  <line x1={ioM.l} x2={ioM.l + ioPw} y1={ioY(tick)} y2={ioY(tick)} className="chart-grid" />
                  <text x={ioM.l - 8} y={ioY(tick) + 4} textAnchor="end" className="chart-label">
                    {tick}
                  </text>
                </g>
              ))}
              <line x1={ioX(20)} y1={ioY(20)} x2={ioX(100)} y2={ioY(100)} className="chart-unity" />
              <line x1={ioM.l} x2={ioM.l + ioPw} y1={ioY(ceiling)} y2={ioY(ceiling)} className="chart-ceiling" />
              <line x1={ioM.l} x2={ioM.l + ioPw} y1={ioY(MAX_MPO_DB_SPL)} y2={ioY(MAX_MPO_DB_SPL)} className="chart-hardcap" />
              <path d={ioPath} className="chart-io" />
              <text x={ioM.l + 8} y={ioY(ceiling) - 6} className="chart-label">
                MPO {ceiling.toFixed(1)}
              </text>
              <text x={ioM.l + ioPw - 4} y={ioY(MAX_MPO_DB_SPL) + 16} textAnchor="end" className="chart-label">
                110 dB SPL hard cap
              </text>
            </svg>
            <dl className="readout readout-4">
              <div>
                <dt>CR</dt>
                <dd>{band.compressionRatio.toFixed(2)}</dd>
              </div>
              <div className="is-principal">
                <dt>Soft gain</dt>
                <dd>{band.gainSoftDb.toFixed(1)} dB</dd>
              </div>
              <div>
                <dt>Speech gain</dt>
                <dd>{band.gainConvDb.toFixed(1)} dB</dd>
              </div>
              <div>
                <dt>Band MPO</dt>
                <dd>{band.mpoDbSpl.toFixed(1)} dB</dd>
              </div>
            </dl>
            <div className="cta-row">
              <a className="btn btn-primary" href={APP_DEMO_URL} target="_blank" rel="noopener noreferrer">
                Open the full simulator
              </a>
            </div>
            <p className="muted">
              The browser simulator at app.solisona.com carries Blend 0x0007 and Comfort 0x0008.
              This page is a teaching view of the fitting curves.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
