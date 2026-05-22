export interface PlateConfig {
  weight: number;
  count: number;
}

export const DEFAULT_BAR_WEIGHT_KG = 20;

export const DEFAULT_PLATES_KG: number[] = [25, 20, 15, 10, 5, 2.5, 1.25, 0.5];

export interface PlateBreakdown {
  perSide: PlateConfig[];
  totalLoaded: number;
  remainder: number;
  bar: number;
}

export const computePlates = (
  targetTotal: number,
  bar = DEFAULT_BAR_WEIGHT_KG,
  available = DEFAULT_PLATES_KG,
): PlateBreakdown => {
  if (!Number.isFinite(targetTotal) || targetTotal <= bar) {
    return { perSide: [], totalLoaded: bar, remainder: Math.max(0, targetTotal - bar), bar };
  }
  const perSideTarget = (targetTotal - bar) / 2;
  let left = Math.round(perSideTarget * 1000) / 1000;
  const out: PlateConfig[] = [];
  for (const p of available) {
    if (left + 1e-6 < p) continue;
    const n = Math.floor((left + 1e-9) / p);
    if (n > 0) {
      out.push({ weight: p, count: n });
      left = Math.round((left - n * p) * 1000) / 1000;
    }
    if (left <= 0) break;
  }
  const loadedPerSide = out.reduce((acc, p) => acc + p.weight * p.count, 0);
  return {
    perSide: out,
    totalLoaded: bar + loadedPerSide * 2,
    remainder: left,
    bar,
  };
};
