import { useEffect, useRef, useState } from "react";
import { useFontsReady, usePrefersReducedMotion } from "../hooks";

type WaveformProps = {
  amplitude: number;
  label: string;
  interactive?: boolean;
};

const SPEED = 1.58;

export function Waveform({ amplitude, label, interactive = false }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const fontsReady = useFontsReady();
  const ampRef = useRef(amplitude);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  ampRef.current = amplitude;
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = false;
    let elapsed = 0;
    let last = performance.now();
    let visible = true;

    const drawFrame = (time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const nextW = Math.floor(width * dpr);
      const nextH = Math.floor(height * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const mid = height / 2;
      const amp = ampRef.current;
      const t = reduced || !interactive ? 0.8 : time;

      const strokeWave = (phase: number, color: string, scale: number, lineWidth: number) => {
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
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      };

      strokeWave(0, "rgba(100, 227, 214, 0.98)", 1, 1.5);
      strokeWave(1.25, "rgba(79, 209, 197, 0.5)", 0.7, 1);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && !document.hidden && visible && !reduced) {
        elapsed += dt * SPEED;
      }
      drawFrame(elapsed);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const redraw = () => {
      drawFrame(interactive && !reduced ? elapsed : 0.8);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (!interactive || reduced) {
          redraw();
          return;
        }
        if (visible && !document.hidden) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    observer.observe(wrap);

    const resize = new ResizeObserver(() => {
      redraw();
    });
    resize.observe(canvas);

    const onVisibility = () => {
      if (!interactive || reduced) {
        redraw();
        return;
      }
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    redraw();
    if (interactive && !reduced) start();

    return () => {
      stop();
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [interactive, reduced, fontsReady, amplitude]);

  return (
    <div className="hero-wave" ref={wrapRef}>
      <div className="wave-meta">
        <span>Sound wave</span>
        <span>{label}</span>
        {interactive && !reduced ? (
          <button
            className="wave-pause"
            type="button"
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? "Play" : "Pause"}
          </button>
        ) : null}
      </div>
      <canvas ref={canvasRef} className="wave-canvas" aria-hidden="true" />
    </div>
  );
}
