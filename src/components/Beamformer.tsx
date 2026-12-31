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
import { useFontsReady, usePrefersReducedMotion } from "../hooks";
import { Waveform } from "./Waveform";

const MODES: { id: BeamMode; label: string }[] = [
  { id: "omni", label: "Omnidirectional" },
  { id: "cardioid", label: "Cardioid" },
  { id: "supercardioid", label: "Supercardioid" },
  { id: "gsc", label: "Adaptive GSC" },
];

function samplePattern(steer: number, mode: BeamMode, noiseAngles: number[]): number[] {
  const values: number[] = [];
  for (let i = 0; i <= 180; i += 1) {
    const world = (i / 180) * Math.PI * 2;
    values.push(patternGain(world - steer, mode, noiseAngles));
  }
  return values;
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function Beamformer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [steer, setSteer] = useState(0);
  const [mode, setMode] = useState<BeamMode>("cardioid");
  const [activeIds, setActiveIds] = useState<string[]>(() => NOISE_SOURCES.map((source) => source.id));
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const fontsReady = useFontsReady();
  const pointerId = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number } | null>(null);
  const dragging = useRef(false);
  const displayed = useRef<number[] | null>(null);
  const animFrom = useRef<number[] | null>(null);
  const animStart = useRef(0);
  const raf = useRef(0);
  const interpolate = useRef(false);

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
  const targetPattern = useMemo(
    () => samplePattern(steer, mode, noiseAngles),
    [steer, mode, noiseAngles],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = (gains: number[]) => {
      const css = canvas.clientWidth || 420;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const next = Math.floor(css * dpr);
      if (canvas.width !== next || canvas.height !== next) {
        canvas.width = next;
        canvas.height = next;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, css, css);

      const cx = css / 2;
      const cy = css / 2;
      const radius = css * 0.357;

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
        const g = gains[i] ?? 0;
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
        const hot = highlightId === source.id;
        const x = cx + Math.sin(a) * (radius + 8);
        const y = cy - Math.cos(a) * (radius + 8);
        ctx.beginPath();
        ctx.arc(x, y, hot ? 8 : on ? 6 : 5, 0, Math.PI * 2);
        if (on) {
          ctx.fillStyle = "#F0C7A8";
          ctx.fill();
        } else {
          ctx.strokeStyle = "rgba(238, 244, 245, 0.72)";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        if (hot) {
          ctx.beginPath();
          ctx.arc(x, y, 12, 0, Math.PI * 2);
          ctx.strokeStyle = "#64E3D6";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = "#EEF4F5";
          ctx.font = "12px Jost, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(source.label, cx, css - 18);
        }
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
      ctx.font = "12px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("FRONT", cx, 22);
      ctx.fillText("REAR", cx, css - 8);
      ctx.fillText("11 mm", cx, cy + 4);

      ctx.fillStyle = "#EEF4F5";
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 3, 0, Math.PI * 2);
      ctx.arc(cx, cy + 10, 3, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      const target = targetPattern;
      if (!interpolate.current || reduced || !animFrom.current) {
        displayed.current = target;
        draw(target);
        return;
      }
      const t = Math.min(1, (now - animStart.current) / 220);
      const eased = easeOut(t);
      const mixed = target.map((value, i) => {
        const from = animFrom.current?.[i] ?? value;
        return from + (value - from) * eased;
      });
      displayed.current = mixed;
      draw(mixed);
      if (t < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        interpolate.current = false;
        displayed.current = target;
      }
    };

    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);

    const resize = new ResizeObserver(() => {
      draw(displayed.current ?? targetPattern);
    });
    resize.observe(canvas);

    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      resize.disconnect();
    };
  }, [steer, mode, noiseAngles, activeIds, highlightId, reduced, fontsReady, targetPattern]);

  const changeMode = (next: BeamMode) => {
    if (next === mode) return;
    animFrom.current = displayed.current ? [...displayed.current] : samplePattern(steer, mode, noiseAngles);
    animStart.current = performance.now();
    interpolate.current = !reduced;
    setMode(next);
  };

  const angleFromPointer = (event: PointerEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement): number => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    return wrapSigned(Math.atan2(x, -y));
  };

  const endPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pointerId.current !== event.pointerId) return;
    const canvas = canvasRef.current;
    if (canvas?.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    pointerId.current = null;
    dragOrigin.current = null;
    dragging.current = false;
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pointerId.current !== null) return;
    pointerId.current = event.pointerId;
    dragOrigin.current = { x: event.clientX, y: event.clientY };
    dragging.current = false;
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pointerId.current !== event.pointerId) return;
    const canvas = canvasRef.current;
    const origin = dragOrigin.current;
    if (!canvas || !origin) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (!dragging.current) {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) && event.pointerType === "touch") {
        pointerId.current = null;
        dragOrigin.current = null;
        return;
      }
      dragging.current = true;
      canvas.setPointerCapture(event.pointerId);
    }
    interpolate.current = false;
    setSteer(angleFromPointer(event, canvas));
  };

  const onKey = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      interpolate.current = false;
      setSteer((value) => wrapSigned(value - Math.PI / 36));
    }
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      interpolate.current = false;
      setSteer((value) => wrapSigned(value + Math.PI / 36));
    }
  };

  const toggleNoise = (id: string) => {
    setActiveIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  return (
    <section className="section" id="beamformer">
      <div className="wrap">
        <div className="section-head section-head-split">
          <div>
            <p className="section-kicker">Cardioid beamformer</p>
            <h2>Steer the 11 mm pair through a cafe of noise.</h2>
          </div>
          <p className="muted">
            The wearable shell places two IM73A135 microphones 11.00 mm apart on the upper rear
            spine. The Rev A.3 shell is a sealed zero-rocker enclosure with a silicone seam
            gasket. Cardioid mode delays the rear mic and subtracts it from the front mic, so
            sound from behind drops while speech from the look direction stays. This plot is a
            teaching view of the planned modes, not a coupler measurement. No IP or ingress
            rating is claimed.
          </p>
        </div>
        <div className="instrument panel">
          <div className="seg mode-row" role="group" aria-label="Beamformer mode">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={mode === item.id ? "seg-btn is-active" : "seg-btn"}
                aria-pressed={mode === item.id}
                onClick={() => changeMode(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="beam-grid">
            <div className="polar-wrap">
              <canvas
                ref={canvasRef}
                className="polar-canvas"
                tabIndex={0}
                role="slider"
                aria-label="Beamformer steering angle"
                aria-valuemin={-180}
                aria-valuemax={180}
                aria-valuenow={degrees}
                aria-valuetext={`${degrees} degrees, ${lookDb.toFixed(1)} dB on axis`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endPointer}
                onPointerCancel={endPointer}
                onLostPointerCapture={endPointer}
                onKeyDown={onKey}
              />
              <div className="steer-row">
                <label className="muted" htmlFor="steer-angle">
                  Steering angle
                </label>
                <strong>{degrees} deg</strong>
              </div>
              <input
                id="steer-angle"
                className="angle-slider"
                type="range"
                min={-180}
                max={180}
                value={degrees}
                onChange={(event) => {
                  interpolate.current = false;
                  setSteer((Number(event.target.value) * Math.PI) / 180);
                }}
              />
              <p className="polar-hint">
                Drag sideways on the plot, or use the slider. Vertical swipes still scroll the page.
              </p>
              <button className="btn btn-ghost" type="button" onClick={() => setSteer(0)}>
                Reset to front
              </button>
            </div>
            <div>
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
                <div className="is-principal">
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
              <div className="noise-count">
                <span>
                  {activeIds.length} of {NOISE_SOURCES.length} noise sources on
                </span>
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() =>
                    setActiveIds(activeIds.length === 0 ? NOISE_SOURCES.map((source) => source.id) : [])
                  }
                >
                  {activeIds.length === 0 ? "Restore all" : "Disable all"}
                </button>
              </div>
              {activeIds.length === 0 ? (
                <p className="muted">SNR gain is unavailable while every noise source is off.</p>
              ) : null}
              <div className="noise-toggles">
                {NOISE_SOURCES.map((source) => {
                  const on = activeIds.includes(source.id);
                  return (
                    <button
                      key={source.id}
                      type="button"
                      className={on ? "chip-btn noise-btn is-active" : "chip-btn noise-btn"}
                      aria-pressed={on}
                      onClick={() => toggleNoise(source.id)}
                      onMouseEnter={() => setHighlightId(source.id)}
                      onMouseLeave={() => setHighlightId(null)}
                      onFocus={() => setHighlightId(source.id)}
                      onBlur={() => setHighlightId(null)}
                    >
                      <svg className="noise-check" viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          d="M3.2 8.2 6.4 11.4 12.8 4.6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                      </svg>
                      <span>
                        {source.label}
                        <small>
                          {source.angleDeg} deg, {source.levelDb} dB
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <Waveform
                amplitude={Math.max(lookGain, 0.04)}
                label={mode === "omni" ? "Omnidirectional path" : "Directional response"}
              />
              <p className="muted">
                Keyboard: focus the plot and use the arrow keys. The slider covers -180 deg to +180
                deg.
              </p>
            </div>
          </div>
        </div>
        <figure className="craft-strip">
          <div className="studio-frame diagram-frame">
            <img
              src="/images/solisona-acoustic-field.png"
              alt="Conceptual acoustic field diagram of the 11 mm dual-mic cardioid pair, with overlapping teal waveforms from 250 Hz to 8 kHz"
              width={1600}
              height={1100}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption>
            <p className="detail-title">11 mm cardioid field, dual mics, 8-band WDRC.</p>
            <p className="muted">
              The wearable microphones sit 11.00 mm apart on the upper rear spine. This diagram is
              a conceptual acoustic field for that pair and the planned 8-band WDRC path. It is not
              a photograph of a built aid. The Rev A.3 shell stays sealed, with a silicone seam
              gasket and no open rocker.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
