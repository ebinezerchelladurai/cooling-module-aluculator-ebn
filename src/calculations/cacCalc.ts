// ═══════════════════════════════════════════════════════════════
// Charge Air Cooler (CAC) Calculations
// ═══════════════════════════════════════════════════════════════

import type { CACInputs, CACResults } from '../types';
import { AIR_PROPERTIES } from '../constants/defaults';

/**
 * Calculate CAC outlet temperature.
 * T_out = T_in - ε × (T_in - T_ambient)
 */
export function calcCACOutletTemp(
  inletTemp: number,    // °C (compressor outlet)
  ambientTemp: number,  // °C
  effectiveness: number // 0–1
): number {
  return inletTemp - effectiveness * (inletTemp - ambientTemp);
}

/**
 * Calculate CAC effectiveness.
 * ε = (T_in - T_out) / (T_in - T_ambient)
 */
export function calcCACEffectiveness(
  inletTemp: number,
  outletTemp: number,
  ambientTemp: number
): number {
  const denom = inletTemp - ambientTemp;
  if (denom <= 0) return 0;
  return (inletTemp - outletTemp) / denom;
}

/**
 * Calculate CAC heat rejection.
 * Q_CAC = ṁ_air × Cp × (T_in - T_out)
 */
export function calcCACHeatRejection(
  airMassFlow: number,  // kg/s
  inletTemp: number,    // °C
  outletTemp: number    // °C
): number {
  return (airMassFlow * AIR_PROPERTIES.specificHeat * (inletTemp - outletTemp)) / 1000; // kW
}

/**
 * Estimate CAC core sizing.
 */
export function estimateCACCoreSize(
  heatRejection: number, // kW
  _ambientTemp: number
): { width: number; height: number; thickness: number } {
  // Based on typical CAC sizing: ~0.15 m² frontal area per 10 kW
  const frontalArea = heatRejection * 0.015; // m²
  const aspectRatio = 1.5; // width/height
  const height = Math.sqrt(frontalArea / aspectRatio) * 1000;
  const width = height * aspectRatio;
  const thickness = 50 + heatRejection * 0.5; // mm

  return {
    width: Math.round(width / 10) * 10,
    height: Math.round(height / 10) * 10,
    thickness: Math.round(thickness / 5) * 5,
  };
}

/**
 * Full CAC calculation.
 */
export function calculateCAC(
  cac: CACInputs,
  ambientTemp: number,
  _airDensity: number
): CACResults {
  if (!cac.enabled) {
    return {
      heatRejection: 0,
      outletTemp: ambientTemp,
      effectiveness: 0,
      coreSize: '—',
      frontalArea: 0,
      airflow: 0,
      pressureDrop: 0,
    };
  }

  const outletTemp = calcCACOutletTemp(
    cac.compressorOutletTemp,
    ambientTemp,
    cac.effectiveness
  );

  const heatRejection = calcCACHeatRejection(
    cac.airMassFlow,
    cac.compressorOutletTemp,
    outletTemp
  );

  const actualEffectiveness = calcCACEffectiveness(
    cac.compressorOutletTemp,
    outletTemp,
    ambientTemp
  );

  // Core size from inputs or estimated
  let coreWidth = cac.coreWidth;
  let coreHeight = cac.coreHeight;
  let coreThickness = cac.coreThickness;

  if (coreWidth <= 0 || coreHeight <= 0) {
    const est = estimateCACCoreSize(heatRejection, ambientTemp);
    coreWidth = est.width;
    coreHeight = est.height;
    coreThickness = est.thickness;
  }

  const frontalArea = (coreWidth / 1000) * (coreHeight / 1000);

  // Airflow requirement
  const airDeltaT = outletTemp - ambientTemp;
  const airMassFlowRequired = airDeltaT > 0
    ? (heatRejection * 1000) / (AIR_PROPERTIES.specificHeat * airDeltaT * 0.5)
    : 0;
  const airflow = airMassFlowRequired > 0
    ? (airMassFlowRequired / 1.1) * 3600
    : 0;

  // Pressure drop estimate
  const pressureDrop = cac.maxPressureDrop * 0.7; // ~70% of max allowable

  return {
    heatRejection,
    outletTemp,
    effectiveness: actualEffectiveness,
    coreSize: `${coreWidth}×${coreHeight}×${coreThickness} mm`,
    frontalArea,
    airflow,
    pressureDrop,
  };
}
