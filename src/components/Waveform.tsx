import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../hooks";

type WaveformProps = {
  amplitude: number;
  label: string;
};

export function Waveform({ amplitude, label }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const ampRef = useRef(amplitude);
  ampRef.current = amplitude;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let raf = 0;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const mid = height / 2;
      const amp = ampRef.current;
      const t = reduced ? 0.8 : frame / 38;

      const strokeWave = (phase: number, color: string, scale: number, glow: number) => {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const n = x / width;
          const envelope = 0.35 + 0.65 * Math.sin(n * Math.PI);
          const y =
            mid +
            Math.sin(n * 9.5 + t + phase) * 22 * amp * envelope * scale +
            Math.sin(n * 21 - t * 1.35 + phase) * 9 * amp * envelope;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = "rgba(100, 227, 214, 0.55)";
        ctx.shadowBlur = reduced ? 0 : glow;
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      strokeWave(0, "rgba(100, 227, 214, 0.98)", 1, 12);
      strokeWave(1.25, "rgba(79, 209, 197, 0.5)", 0.7, 8);

      if (!reduced) {
        frame += 1;
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced]);

  return (
    <div className="hero-wave">
      <div className="wave-meta">
        <span>Sound wave</span>
        <span>{label}</span>
      </div>
      <canvas ref={canvasRef} className="wave-canvas" aria-hidden="true" />
    </div>
  );
}
