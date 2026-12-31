/**
 * Teaching port of the open 8-band LR4 WDRC fitter used by the 48 kHz
 * simulator and the Stage 1 companion app. Research approximation only.
 * Not licensed NAL-NL2 and not a clinical fitting.
 */

export const AUDIOGRAM_FREQS = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000] as const;
export const AUDIOGRAM_MIN_DB_HL = -10;
export const AUDIOGRAM_MAX_DB_HL = 120;
export const DEFAULT_MPO_DB_SPL = 100;
export const MAX_MPO_DB_SPL = 110;
export const INPUT_LEVELS = [50, 65, 80] as const;

const NALR_C: Record<number, number> = {
  250: -17.0,
  500: -8.0,
  1000: 1.0,
  2000: -1.0,
  3000: -2.0,
  4000: -2.0,
  6000: -2.0,
  8000: -2.0,
};

export type Ear = "left" | "right";

export type Audiogram = {
  name: string;
  left: number[];
  right: number[];
};

export type BandFit = {
  centreHz: number;
  thresholdDbHl: number;
  gainSoftDb: number;
  gainConvDb: number;
  gainLoudDb: number;
  compressionRatio: number;
  kneepointDbSpl: number;
  expansionThresholdDbSpl: number;
  mpoDbSpl: number;
};

export const PRESETS: Record<string, { label: string; audiogram: Audiogram }> = {
  "mild-hf": {
    label: "Mild high-frequency slope",
    audiogram: {
      name: "mild-hf",
      left: [15, 20, 25, 35, 45, 55, 60, 65],
      right: [15, 20, 25, 40, 50, 55, 65, 70],
    },
  },
  "moderate-sloping": {
    label: "Moderate sloping",
    audiogram: {
      name: "moderate-sloping",
      left: [25, 30, 40, 50, 55, 60, 65, 70],
      right: [25, 30, 40, 50, 55, 65, 70, 75],
    },
  },
  "flat-mild": {
    label: "Flat mild",
    audiogram: {
      name: "flat-mild",
      left: [30, 30, 30, 30, 30, 30, 30, 30],
      right: [30, 30, 30, 30, 30, 30, 30, 30],
    },
  },
  "cookie-bite": {
    label: "Cookie-bite / mid-frequency",
    audiogram: {
      name: "cookie-bite",
      left: [25, 40, 55, 60, 55, 45, 35, 30],
      right: [25, 45, 55, 60, 55, 40, 35, 30],
    },
  },
};

export function cloneAudiogram(audiogram: Audiogram): Audiogram {
  return { name: audiogram.name, left: [...audiogram.left], right: [...audiogram.right] };
}

export function clampThreshold(dbHl: number): number {
  if (!Number.isFinite(dbHl)) return 0;
  return Math.max(AUDIOGRAM_MIN_DB_HL, Math.min(AUDIOGRAM_MAX_DB_HL, dbHl));
}

export function formatHz(hz: number): string {
  return hz >= 1000 ? `${hz / 1000} kHz` : `${hz} Hz`;
}

function pyRound(x: number, digits: number): number {
  if (!Number.isFinite(x)) return x;
  const f = 10 ** digits;
  const y = x * f;
  const floor = Math.floor(y);
  const diff = y - floor;
  let r: number;
  if (Math.abs(diff - 0.5) < 1e-9) {
    r = floor % 2 === 0 ? floor : floor + 1;
  } else {
    r = Math.round(y);
  }
  const out = r / f;
  return out === 0 ? 0 : out;
}

function nalRInsertionGain(hl: number[]): number[] {
  const pta = (hl[1] + hl[2] + hl[3]) / 3;
  return AUDIOGRAM_FREQS.map((f, i) => 0.15 * pta + 0.31 * hl[i] + NALR_C[f]);
}

export function compressionRatio(hl: number): number {
  return Math.min(3.2, Math.max(1.0, 1.0 + Math.max(hl, 0.0) / 45.0));
}

export function bandMpo(hl: number): number {
  return Math.min(MAX_MPO_DB_SPL, Math.max(DEFAULT_MPO_DB_SPL, 100.0 + 0.12 * Math.max(hl - 20.0, 0.0)));
}

export function fitEar(hl: number[]): BandFit[] {
  const base = nalRInsertionGain(hl);
  return AUDIOGRAM_FREQS.map((f, i) => {
    const conv = Math.max(base[i] - 2.0, 0.0);
    const cr = compressionRatio(hl[i]);
    const slope = 1.0 - 1.0 / cr;
    const g50 = Math.min(conv + 15.0 * slope, 45.0);
    const g80 = Math.max(conv - 15.0 * slope, 0.0);
    return {
      centreHz: f,
      thresholdDbHl: hl[i],
      gainSoftDb: pyRound(g50, 2),
      gainConvDb: pyRound(conv, 2),
      gainLoudDb: pyRound(g80, 2),
      compressionRatio: pyRound(cr, 2),
      kneepointDbSpl: 50.0,
      expansionThresholdDbSpl: 40.0,
      mpoDbSpl: pyRound(bandMpo(hl[i]), 1),
    };
  });
}

export function gainForLevel(levelDbSpl: number, band: BandFit): number {
  const L = levelDbSpl;
  const g50 = band.gainSoftDb;
  const g65 = band.gainConvDb;
  const g80 = band.gainLoudDb;
  const knee = band.kneepointDbSpl;
  const expThr = band.expansionThresholdDbSpl;
  let g: number;
  if (L < expThr) g = g50 - (2.0 - 1.0) * (expThr - L);
  else if (L <= knee) g = g50;
  else if (L <= 65.0) g = g50 + ((g65 - g50) * (L - 50.0)) / 15.0;
  else g = g65 + ((g80 - g65) * (L - 65.0)) / 15.0;
  const out = L + g;
  if (out > band.mpoDbSpl) g = band.mpoDbSpl - L;
  return g;
}

export function outputForLevel(levelDbSpl: number, band: BandFit, ceilingDbSpl: number): number {
  const out = levelDbSpl + gainForLevel(levelDbSpl, band);
  return Math.min(out, band.mpoDbSpl, ceilingDbSpl);
}

export function appliedCeiling(bands: BandFit[], userCeiling = DEFAULT_MPO_DB_SPL): number {
  return Math.min(userCeiling, ...bands.map((band) => band.mpoDbSpl));
}
