// ═══════════════════════════════════════════════════════════════
// Radiator Core Sizing Calculations
// ═══════════════════════════════════════════════════════════════

import type { RadiatorInputs, RadiatorSizingResults, RadiatorConfiguration } from '../types';
import { TYPICAL_U_VALUES } from '../constants/defaults';

/**
 * Calculate Log Mean Temperature Difference (LMTD).
 * For counter-flow: ΔTLM = (ΔT1 - ΔT2) / ln(ΔT1 / ΔT2)
 */
export function calcLMTD(
  hotIn: number,   // Coolant inlet
  hotOut: number,  // Coolant outlet
  coldIn: number,  // Air inlet (ambient)
  coldOut: number  // Air outlet
): number {
  const dt1 = hotIn - coldOut;
  const dt2 = hotOut - coldIn;

  if (dt1 <= 0 || dt2 <= 0) return 0;
  if (Math.abs(dt1 - dt2) < 0.001) return dt1;

  return (dt1 - dt2) / Math.log(dt1 / dt2);
}

/**
 * Get overall heat transfer coefficient based on fin type.
 */
export function getOverallU(finType: string): number {
  const key = `radiator_${finType}` as keyof typeof TYPICAL_U_VALUES;
  return TYPICAL_U_VALUES[key] ?? 40;
}

/**
 * Calculate required heat transfer area.
 * Q = U × A × ΔTLM → A = Q / (U × ΔTLM)
 */
export function calcRequiredArea(
  heatRejection: number, // kW
  U: number,             // W/(m²·K)
  lmtd: number           // °C
): number {
  if (U <= 0 || lmtd <= 0) return 0;
  return (heatRejection * 1000) / (U * lmtd); // m²
}

/**
 * Calculate core volume.
 */
export function calcCoreVolume(
  width: number,    // mm
  height: number,   // mm
  thickness: number // mm
): number {
  return (width / 1000) * (height / 1000) * (thickness / 1000); // m³
}

/**
 * Estimate number of tubes based on core dimensions and tube pitch.
 */
export function estimateTubeCount(
  coreHeight: number,  // mm
  tubePitch: number,   // mm
  rows: number
): number {
  if (tubePitch <= 0) return 0;
  return Math.floor(coreHeight / tubePitch) * rows;
}

/**
 * Estimate fin area (air-side extended surface area).
 */
export function estimateFinArea(
  coreWidth: number,     // mm
  coreHeight: number,    // mm
  coreThickness: number, // mm
  finPitch: number,      // mm
  finThickness: number   // mm
): number {
  if (finPitch <= 0) return 0;
  const nFins = Math.floor(coreWidth / finPitch);
  // Each fin has two sides exposed to air
  const singleFinArea = 2 * (coreHeight / 1000) * (coreThickness / 1000);
  return nFins * singleFinArea * (1 - finThickness / finPitch); // m²
}

/**
 * Calculate the heat rejection capacity of a given radiator configuration.
 */
export function calcRadiatorCapacity(
  radiator: RadiatorInputs,
  coolantInlet: number,
  coolantOutlet: number,
  ambientTemp: number,
  airDeltaT: number
): number {
  const airOutTemp = ambientTemp + airDeltaT;
  const lmtd = calcLMTD(coolantOutlet, coolantInlet, ambientTemp, airOutTemp);
  const U = getOverallU(radiator.finType);
  const finArea = estimateFinArea(
    radiator.coreWidth, radiator.coreHeight, radiator.coreThickness,
    radiator.finPitch, radiator.finThickness
  );
  // Heat rejection = U × A × LMTD
  return (U * finArea * lmtd) / 1000; // kW
}

/**
 * Full radiator sizing calculation.
 */
export function calculateRadiatorSizing(
  heatRejection: number,  // kW
  radiator: RadiatorInputs,
  coolantInlet: number,   // °C
  coolantOutlet: number,  // °C
  ambientTemp: number     // °C
): RadiatorSizingResults {
  // Air outlet temperature estimation (65% approach)
  const coolantAvg = (coolantInlet + coolantOutlet) / 2;
  const airDeltaT = (coolantAvg - ambientTemp) * 0.65;
  const airOutTemp = ambientTemp + airDeltaT;

  const lmtd = calcLMTD(coolantOutlet, coolantInlet, ambientTemp, airOutTemp);
  const U = getOverallU(radiator.finType);
  const requiredArea = calcRequiredArea(heatRejection, U, lmtd);

  const frontalArea = (radiator.coreWidth / 1000) * (radiator.coreHeight / 1000);
  const coreVolume = calcCoreVolume(radiator.coreWidth, radiator.coreHeight, radiator.coreThickness);
  const estimatedTubes = estimateTubeCount(radiator.coreHeight, radiator.tubePitch, radiator.tubeRows);
  const estimatedFinArea_val = estimateFinArea(
    radiator.coreWidth, radiator.coreHeight, radiator.coreThickness,
    radiator.finPitch, radiator.finThickness
  );

  // Calculate capacity of current configuration
  const calculatedHeatRejection = (U * estimatedFinArea_val * lmtd) / 1000;

  return {
    lmtd,
    requiredArea,
    requiredFrontalArea: frontalArea,
    coreVolume,
    estimatedTubes,
    estimatedFinArea: estimatedFinArea_val,
    overallU: U,
    calculatedHeatRejection,
  };
}

/**
 * Generate multiple radiator configurations for comparison (§10).
 */
export function generateConfigurations(
  requiredHeatRejection: number,
  baseRadiator: RadiatorInputs,
  coolantInlet: number,
  coolantOutlet: number,
  ambientTemp: number,
  airDensity: number
): RadiatorConfiguration[] {
  const widths = [
    baseRadiator.coreWidth - 50,
    baseRadiator.coreWidth,
    baseRadiator.coreWidth + 50,
    baseRadiator.coreWidth + 100,
  ].filter(w => w >= 400);

  const heights = [
    baseRadiator.coreHeight - 50,
    baseRadiator.coreHeight,
    baseRadiator.coreHeight + 50,
  ].filter(h => h >= 300);

  const thicknesses = [42, 52, 56, 65];
  const rowOptions = [2, 3];

  const configs: RadiatorConfiguration[] = [];
  let id = 0;

  for (const w of widths) {
    for (const h of heights) {
      for (const t of thicknesses) {
        for (const rows of rowOptions) {
          const testRadiator: RadiatorInputs = {
            ...baseRadiator,
            coreWidth: w,
            coreHeight: h,
            coreThickness: t,
            tubeRows: rows,
          };

          const coolantAvg = (coolantInlet + coolantOutlet) / 2;
          const airDeltaT = (coolantAvg - ambientTemp) * 0.65;
          const capacity = calcRadiatorCapacity(testRadiator, coolantInlet, coolantOutlet, ambientTemp, airDeltaT);

          // Skip configurations that don't meet 90% of requirement
          if (capacity < requiredHeatRejection * 0.9) continue;

          const frontalArea = (w / 1000) * (h / 1000);
          const volume = (w / 1000) * (h / 1000) * (t / 1000);

          // Estimate mass (aluminum radiator: ~2500 kg/m³ effective)
          const mass = volume * 2500 * 0.15; // ~15% solid fraction

          // Air-side pressure drop estimate
          const airVelocity = 5; // m/s typical
          const airPressureDrop = 25 * rows * (airDensity * airVelocity * airVelocity / 2) * (t / 52);

          // Coolant-side pressure drop estimate
          const coolantPressureDrop = 0.025 * (w / 1000 / 0.003) * (1040 * 1.5 * 1.5 / 2) / 1000 * rows;

          // Fan power requirement estimate
          const airflowM3h = frontalArea * airVelocity * 3600;
          const fanPower = (airPressureDrop * airflowM3h / 3600) / (0.55 * 1000);

          const thermalMargin = ((capacity - requiredHeatRejection) / requiredHeatRejection) * 100;

          // Cost index (relative: larger = more expensive)
          const costIndex = (w * h * t * rows) / (750 * 650 * 52 * 2) * 100;

          // Packaging score (prefer smaller; 100 = same as base, lower = bigger)
          const packagingScore = Math.max(0, 100 - (frontalArea / ((baseRadiator.coreWidth / 1000) * (baseRadiator.coreHeight / 1000)) - 1) * 50);

          // Overall score: lower is better
          const overallScore =
            (mass / 30) * 25 +           // Mass weight: 25%
            (costIndex / 100) * 20 +      // Cost weight: 20%
            (airPressureDrop / 200) * 15 + // Air ΔP weight: 15%
            (coolantPressureDrop / 50) * 10 + // Coolant ΔP weight: 10%
            ((100 - packagingScore) / 100) * 15 + // Packaging weight: 15%
            (thermalMargin < 10 ? (10 - thermalMargin) * 2 : 0) + // Margin penalty
            (thermalMargin > 30 ? (thermalMargin - 30) * 0.5 : 0); // Over-design penalty

          configs.push({
            id: String.fromCharCode(65 + id),
            width: w,
            height: h,
            thickness: t,
            rows,
            finPitch: baseRadiator.finPitch,
            heatRejection: capacity,
            airPressureDrop,
            coolantPressureDrop,
            mass,
            costIndex,
            packagingScore,
            fanRequirement: fanPower,
            thermalMargin,
            overallScore,
          });
          id++;
        }
      }
    }
  }

  // Sort by overall score (lower = better) and take top 10
  configs.sort((a, b) => a.overallScore - b.overallScore);
  return configs.slice(0, 10).map((c, i) => ({ ...c, id: String.fromCharCode(65 + i) }));
}
