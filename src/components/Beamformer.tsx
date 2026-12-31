import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  NOISE_SOURCES,
  patternDb,
  patternGain,
  rearAttenuationDb,
  signedDeg,
  snrGainDb,
  wrapSigned,
  type BeamMode,
} from "../dsp";
import { usePrefersReducedMotion } from "../hooks";
import { Waveform } from "./Waveform";

const SIZE = 420;

const MODES: { id: BeamMode; label: string }[] = [
  { id: "omni", label: "Omnidirectional" },
  { id: "cardioid", label: "Cardioid" },
  { id: "supercardioid", label: "Supercardioid" },
  { id: "gsc", label: "Adaptive GSC" },
];

function angleFromPointer(event: PointerEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement): number {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * SIZE - SIZE / 2;
  const y = ((event.clientY - rect.top) / rect.height) * SIZE - SIZE / 2;
  return wrapSigned(Math.atan2(x, -y));
}

export function Beamformer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [steer, setSteer] = useState(0);
  const [mode, setMode] = useState<BeamMode>("cardioid");
  const [activeIds, setActiveIds] = useState<string[]>(() => NOISE_SOURCES.map((source) => source.id));
  const reduced = usePrefersReducedMotion();

  const activeNoise = useMemo(
    () => NOISE_SOURCES.filter((source) => activeIds.includes(source.id)),
    [activeIds],
  );
  const noiseAngles = useMemo(
    () => activeNoise.map((source) => (source.angleDeg * Math.PI) / 180 - steer),
    [activeNoise, steer],
  );
  const lookGain = patternGain(0, mode, noiseAngles);
  const lookDb = patternDb(lookGain);
  const degrees = signedDeg(steer);
  const snr = snrGainDb(mode, steer, activeNoise);
  const rearDb = rearAttenuationDb(mode, noiseAngles);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, SIZE, SIZE);

    const cx = SIZE / 2;
    const cy = SIZE / 2;
    const radius = 150;

    ctx.strokeStyle = "rgba(155, 179, 184, 0.28)";
    ctx.lineWidth = 1;
    for (let ring = 1; ring <= 4; ring += 1) {
      ctx.beginPath();
      ctx.arc(cx, cy, (radius * ring) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(155, 179, 184, 0.7)";
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      const x = cx + Math.sin(a) * radius;
      const y = cy - Math.cos(a) * radius;
      ctx.beginPath();
      ctx.arc(x, y, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    for (let i = 0; i <= 180; i += 1) {
      const world = (i / 180) * Math.PI * 2;
      const g = patternGain(world - steer, mode, noiseAngles);
      const x = cx + Math.sin(world) * radius * Math.min(g, 1.15);
      const y = cy - Math.cos(world) * radius * Math.min(g, 1.15);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(79, 209, 197, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "#64E3D6";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    for (const source of NOISE_SOURCES) {
      const a = (source.angleDeg * Math.PI) / 180;
      const on = activeIds.includes(source.id);
      const x = cx + Math.sin(a) * (radius + 8);
      const y = cy - Math.cos(a) * (radius + 8);
      ctx.beginPath();
      ctx.arc(x, y, on ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = on ? "#F0C7A8" : "rgba(155, 179, 184, 0.35)";
      ctx.fill();
    }

    const sx = cx + Math.sin(steer) * (radius + 18);
    const sy = cy - Math.cos(steer) * (radius + 18);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(sx, sy);
    ctx.strokeStyle = "rgba(238, 244, 245, 0.55)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#EEF4F5";
    ctx.fill();
    ctx.strokeStyle = "#4FD1C5";
    ctx.stroke();

    ctx.fillStyle = "#9BB3B8";
    ctx.font = "11px JetBrains Mono, monospace";
    ctx.textAlign = "center";
    ctx.fillText("FRONT", cx, 28);
    ctx.fillText("REAR", cx, SIZE - 16);
    ctx.fillText("11 mm", cx, cy + 4);

    ctx.fillStyle = "#EEF4F5";
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 3, 0, Math.PI * 2);
    ctx.arc(cx, cy + 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }, [steer, mode, noiseAngles, activeIds, reduced]);

  const onPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    setSteer(angleFromPointer(event, canvas));
  };

  const onKey = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setSteer((value) => wrapSigned(value - Math.PI / 36));
    }
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      setSteer((value) => wrapSigned(value + Math.PI / 36));
    }
  };

  const toggleNoise = (id: string) => {
    setActiveIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  return (
    <section className="section" id="beamformer">
      <div className="wrap">
        <div className="section-head">
          <p className="section-kicker">Cardioid beamformer</p>
          <h2>Steer the 11 mm pair through a cafe of noise.</h2>
          <p className="muted">
            The wearable shell places two IM73A135 microphones 11.00 mm apart on the upper rear
            spine. The Rev A.3 shell is a sealed zero-rocker enclosure with a silicone seam
            gasket. Cardioid mode delays the rear mic and subtracts it from the front mic, so
            sound from behind drops while speech from the look direction stays. This plot is a
            teaching view of the planned modes, not a coupler measurement. No IP or ingress
            rating is claimed.
          </p>
        </div>
        <div className="mode-row" role="tablist" aria-label="Beamformer mode">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={mode === item.id ? "seg-btn is-active" : "seg-btn"}
              aria-selected={mode === item.id}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="beam-grid">
          <div className="glass panel polar-wrap">
            <canvas
              ref={canvasRef}
              className="polar-canvas"
              width={SIZE}
              height={SIZE}
              tabIndex={0}
              role="slider"
              aria-label="Beamformer steering angle"
              aria-valuemin={-180}
              aria-valuemax={180}
              aria-valuenow={degrees}
              aria-valuetext={`${degrees} degrees, ${lookDb.toFixed(1)} dB on axis`}
              onPointerDown={onPointer}
              onPointerMove={(event) => {
                if (event.buttons === 0) return;
                onPointer(event);
              }}
              onKeyDown={onKey}
            />
            <label className="muted" htmlFor="steer-angle">
              Steering angle
            </label>
            <input
              id="steer-angle"
              className="angle-slider"
              type="range"
              min={-180}
              max={180}
              value={degrees}
              onChange={(event) => setSteer((Number(event.target.value) * Math.PI) / 180)}
            />
            <div className="noise-toggles">
              {NOISE_SOURCES.map((source) => {
                const on = activeIds.includes(source.id);
                return (
                  <button
                    key={source.id}
                    type="button"
                    className={on ? "chip-btn is-active" : "chip-btn"}
                    aria-pressed={on}
                    onClick={() => toggleNoise(source.id)}
                  >
                    {source.label}
                    <small>
                      {source.angleDeg} deg, {source.levelDb} dB
                    </small>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="glass panel">
            <p className="detail-title">Spatial response</p>
            <p className="muted">
              Speech is treated as on-axis with the look direction. SNR gain and rear attenuation
              update with steering, mode, and the noise sources that are switched on. Adaptive GSC
              on this page is a teaching sketch of extra nulls toward active noise, not a measured
              canceller.
            </p>
            <dl className="readout readout-4">
              <div>
                <dt>Steer</dt>
                <dd>{degrees} deg</dd>
              </div>
              <div>
                <dt>On axis</dt>
                <dd>{lookDb.toFixed(1)} dB</dd>
              </div>
              <div>
                <dt>SNR gain</dt>
                <dd>{snr === null ? "n/a" : `${snr.toFixed(1)} dB`}</dd>
              </div>
              <div>
                <dt>Rear atten.</dt>
                <dd>{rearDb.toFixed(1)} dB</dd>
              </div>
            </dl>
            <Waveform
              amplitude={Math.max(lookGain, 0.04)}
              label={mode === "omni" ? "Omnidirectional path" : "Directional response"}
            />
            <p className="muted" style={{ marginBottom: 0 }}>
              Keyboard: focus the plot and use the arrow keys. The slider covers -180 deg to +180
              deg.
            </p>
          </div>
        </div>
        <figure className="craft-strip">
          <div className="studio-frame macro-render">
            <img
              src="/images/c3-spine-macro.jpg"
              alt="Macro concept render of the frosted smoky-teal shell wall, brushed titanium spine, and acoustic port"
              width={1152}
              height={864}
              loading="lazy"
            />
          </div>
          <figcaption>
            <p className="section-kicker">Shell and spine</p>
            <p className="detail-title">Frosted polycarbonate, titanium ridge, acoustic port.</p>
            <p className="muted">
              The wearable microphones sit 11.00 mm apart on the upper rear spine. This macro is a
              concept render of that wall, the brushed titanium ridge, and the port. It is not a
              photograph of a built aid. The Rev A.3 shell stays sealed, with a silicone seam
              gasket and no open rocker.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
