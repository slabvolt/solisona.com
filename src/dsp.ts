/** Ideal first-order cardioid. 0 rad is the front, pi is the rear null. */
export function cardioidGain(thetaRad: number): number {
  return Math.max(0, 0.5 * (1 + Math.cos(thetaRad)));
}

export function cardioidDb(thetaRad: number): number {
  const gain = cardioidGain(thetaRad);
  if (gain < 0.001) return -60;
  return 20 * Math.log10(gain);
}

export function wrapAngle(rad: number): number {
  const tau = Math.PI * 2;
  return ((rad % tau) + tau) % tau;
}

export function deg(rad: number): number {
  return (wrapAngle(rad) * 180) / Math.PI;
}
