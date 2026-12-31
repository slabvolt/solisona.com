/** Ideal first-order patterns. 0 rad is the look direction, pi is the rear. */

export type BeamMode = "omni" | "cardioid" | "supercardioid" | "gsc";

export function wrapAngle(rad: number): number {
  const tau = Math.PI * 2;
  return ((rad % tau) + tau) % tau;
}

export function wrapSigned(rad: number): number {
  const wrapped = wrapAngle(rad);
  return wrapped > Math.PI ? wrapped - Math.PI * 2 : wrapped;
}

export function deg(rad: number): number {
  return (wrapSigned(rad) * 180) / Math.PI;
}

export function signedDeg(rad: number): number {
  return Math.round(deg(rad));
}

function firstOrderGain(thetaRad: number, alpha: number): number {
  return Math.abs(alpha + (1 - alpha) * Math.cos(thetaRad));
}

export function patternGain(thetaRad: number, mode: BeamMode, noiseAngles: number[] = []): number {
  const phi = wrapSigned(thetaRad);
  if (mode === "omni") return 1;
  if (mode === "cardioid") return Math.max(0, 0.5 * (1 + Math.cos(phi)));
  if (mode === "supercardioid") return firstOrderGain(phi, 0.37);

  const cardioid = Math.max(0.02, 0.5 * (1 + Math.cos(phi)));
  if (noiseAngles.length === 0) return cardioid;
  let extra = 1;
  for (const noise of noiseAngles) {
    const delta = wrapSigned(phi - noise);
    const lobe = Math.exp(-0.5 * (delta / 0.42) ** 2);
    extra *= 1 - 0.62 * lobe;
  }
  return Math.max(0.015, cardioid * extra);
}

export function patternDb(gain: number): number {
  if (gain < 0.001) return -60;
  return 20 * Math.log10(gain);
}

export function cardioidGain(thetaRad: number): number {
  return patternGain(thetaRad, "cardioid");
}

export function cardioidDb(thetaRad: number): number {
  return patternDb(cardioidGain(thetaRad));
}

export type NoiseSource = {
  id: string;
  label: string;
  angleDeg: number;
  levelDb: number;
};

export const NOISE_SOURCES: NoiseSource[] = [
  { id: "espresso", label: "Espresso Machine", angleDeg: 72, levelDb: 68 },
  { id: "traffic", label: "Traffic", angleDeg: -118, levelDb: 70 },
  { id: "hvac", label: "HVAC", angleDeg: 148, levelDb: 62 },
  { id: "side-table", label: "Side Table", angleDeg: -52, levelDb: 64 },
  { id: "crowd-rear", label: "Crowd Rear", angleDeg: 180, levelDb: 66 },
  { id: "fan", label: "Fan", angleDeg: 118, levelDb: 60 },
  { id: "cutlery", label: "Cutlery", angleDeg: -84, levelDb: 63 },
];

export function snrGainDb(
  mode: BeamMode,
  steerRad: number,
  active: NoiseSource[],
  speechLevelDb = 65,
): number | null {
  if (active.length === 0) return null;
  const speechPowerIn = 10 ** (speechLevelDb / 10);
  const noisePowerIn = active.reduce((sum, source) => sum + 10 ** (source.levelDb / 10), 0);
  const speechGain = patternGain(0, mode, active.map((source) => ((source.angleDeg * Math.PI) / 180) - steerRad));
  const noisePowerOut = active.reduce((sum, source) => {
    const rel = (source.angleDeg * Math.PI) / 180 - steerRad;
    const g = patternGain(rel, mode, active.map((item) => ((item.angleDeg * Math.PI) / 180) - steerRad));
    return sum + 10 ** (source.levelDb / 10) * g * g;
  }, 0);
  const speechPowerOut = speechPowerIn * speechGain * speechGain;
  const snrIn = 10 * Math.log10(speechPowerIn / Math.max(noisePowerIn, 1e-12));
  const snrOut = 10 * Math.log10(Math.max(speechPowerOut, 1e-12) / Math.max(noisePowerOut, 1e-12));
  return snrOut - snrIn;
}

export function rearAttenuationDb(mode: BeamMode, noiseAngles: number[]): number {
  const front = patternGain(0, mode, noiseAngles);
  const rear = patternGain(Math.PI, mode, noiseAngles);
  const ratio = Math.max(front, 1e-6) / Math.max(rear, 1e-6);
  return Math.min(60, 20 * Math.log10(ratio));
}
