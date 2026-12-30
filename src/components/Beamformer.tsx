import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cardioidDb, cardioidGain, deg, wrapAngle } from "../dsp";
import { usePrefersReducedMotion } from "../hooks";
import { Waveform } from "./Waveform";

const SIZE = 420;

function angleFromPointer(event: PointerEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement): number {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * SIZE - SIZE / 2;
  const y = ((event.clientY - rect.top) / rect.height) * SIZE - SIZE / 2;
  return wrapAngle(Math.atan2(x, -y));
}

export function Beamformer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theta, setTheta] = useState(0);
  const reduced = usePrefersReducedMotion();
  const gain = cardioidGain(theta);
  const db = cardioidDb(theta);
  const degrees = Math.round(deg(theta));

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
      const a = (i / 180) * Math.PI * 2;
      const g = cardioidGain(a);
      const x = cx + Math.sin(a) * radius * g;
      const y = cy - Math.cos(a) * radius * g;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(79, 209, 197, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "#64E3D6";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const sx = cx + Math.sin(theta) * (radius + 18);
    const sy = cy - Math.cos(theta) * (radius + 18);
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
  }, [theta, reduced]);

  const onPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    setTheta(angleFromPointer(event, canvas));
  };

  const onKey = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setTheta((value) => wrapAngle(value - Math.PI / 36));
    }
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      setTheta((value) => wrapAngle(value + Math.PI / 36));
    }
  };

  return (
    <section className="section" id="beamformer">
      <div className="wrap">
        <div className="section-head">
          <p className="section-kicker">Cardioid beamformer</p>
          <h2>Drag the source around the 11 mm pair.</h2>
          <p className="muted">
            The wearable shell places two IM73A135 microphones 11.00 mm apart on the upper rear spine.
            The Rev A.3 shell is sealed with a silicone seam gasket. Cardioid mode delays the rear
            mic and subtracts it from the front mic, so sound from behind drops while speech from
            the front stays. This plot is the ideal cardioid used by the 48 kHz simulator. It is a
            teaching view, not a coupler measurement.
          </p>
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
              aria-label="Sound source angle around the cardioid beamformer"
              aria-valuemin={0}
              aria-valuemax={359}
              aria-valuenow={degrees}
              aria-valuetext={`${degrees} degrees, ${db.toFixed(1)} dB relative to the front`}
              onPointerDown={onPointer}
              onPointerMove={(event) => {
                if (event.buttons === 0) return;
                onPointer(event);
              }}
              onKeyDown={onKey}
            />
            <label className="muted" htmlFor="source-angle">
              Source angle
            </label>
            <input
              id="source-angle"
              className="angle-slider"
              type="range"
              min={0}
              max={359}
              value={degrees}
              onChange={(event) => setTheta((Number(event.target.value) * Math.PI) / 180)}
            />
          </div>
          <div className="glass panel">
            <p className="detail-title">Spatial response</p>
            <p className="muted">
              On axis, the cardioid keeps the front signal. At the rear, the delayed subtraction
              cancels. Move the source and the waveform follows that attenuation.
            </p>
            <dl className="readout">
              <div>
                <dt>Angle</dt>
                <dd>{degrees} deg</dd>
              </div>
              <div>
                <dt>Gain</dt>
                <dd>{gain.toFixed(2)}</dd>
              </div>
              <div>
                <dt>Level</dt>
                <dd>{db.toFixed(1)} dB</dd>
              </div>
            </dl>
            <Waveform
              amplitude={Math.max(gain, 0.04)}
              label={gain < 0.15 ? "Rear rejection" : "Adaptive response"}
            />
            <p className="muted" style={{ marginBottom: 0 }}>
              Keyboard: focus the plot and use the arrow keys. The slider does the same job.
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
              photograph of a built aid.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
