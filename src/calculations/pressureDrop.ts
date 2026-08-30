// ═══════════════════════════════════════════════════════════════
// Pressure Drop Calculations
// ═══════════════════════════════════════════════════════════════

import type { RadiatorInputs, PressureDropResults } from '../types';
import { PRESSURE_DROP_COEFFICIENTS } from '../constants/defaults';

/**
 * Calculate coolant-side pressure drop through radiator.
 * ΔP = f × (L/Dh) × (ρV²/2)
 */
export function calcCoolantPressureDrop(
  radiator: RadiatorInputs,
  coolantDensity: number,   // kg/m³
  coolantVelocity: number   // m/s
): number {
  const f = PRESSURE_DROP_COEFFICIENTS.radiator_coolant_friction;
  const L = radiator.coreWidth / 1000; // m (flow length)
  const Dh = 2 * (radiator.tubeWidth / 1000) * (radiator.tubeHeight / 1000) /
    ((radiator.tubeWidth / 1000) + (radiator.tubeHeight / 1000)); // Hydraulic diameter

  if (Dh <= 0) return 0;

  const dynamicPressure = coolantDensity * coolantVelocity * coolantVelocity / 2;
  return (f * (L / Dh) * dynamicPressure) / 1000 * radiator.tubeRows; // kPa
}

/**
 * Calculate air-side pressure drop through a component.
 * ΔP = K × (ρV²/2)
 */
export function calcAirPressureDrop(
  K: number,
  airDensity: number,
  airVelocity: number,
  rows: number = 1,
  thickness: number = 52  // mm
): number {
  const dynamicPressure = airDensity * airVelocity * airVelocity / 2;
  return K * dynamicPressure * rows * (thickness / 52); // Pa
}

/**
 * Full pressure drop calculation for the cooling module.
 */
export function calculatePressureDrops(
  radiator: RadiatorInputs,
  coolantDensity: number,
  coolantVelocity: number,
  airDensity: number,
  airVelocity: number,
  cacEnabled: boolean,
  condenserEnabled: boolean
): PressureDropResults {
  const radiatorCoolant = calcCoolantPressureDrop(radiator, coolantDensity, coolantVelocity);

  const radiatorAir = calcAirPressureDrop(
    PRESSURE_DROP_COEFFICIENTS.radiator_air_K,
    airDensity,
    airVelocity,
    radiator.tubeRows,
    radiator.coreThickness
  );

  const cacAir = cacEnabled
    ? calcAirPressureDrop(PRESSURE_DROP_COEFFICIENTS.cac_air_K, airDensity, airVelocity)
    : 0;

  const condenserAir = condenserEnabled
    ? calcAirPressureDrop(PRESSURE_DROP_COEFFICIENTS.condenser_air_K, airDensity, airVelocity)
    : 0;

  const oilCooler = calcAirPressureDrop(15, airDensity, airVelocity);

  const totalModuleAir = radiatorAir + cacAir + condenserAir + oilCooler;

  return {
    radiatorCoolant,
    radiatorAir,
    cacAir,
    condenserAir,
    oilCooler,
    totalModuleAir,
  };
}
