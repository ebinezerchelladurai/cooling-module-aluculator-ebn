// ═══════════════════════════════════════════════════════════════
// Heat Rejection Calculations
// ═══════════════════════════════════════════════════════════════

import type { EngineInputs, EnvironmentInputs, HeatRejectionResults } from '../types';
import { HEAT_REJECTION_FACTORS, WASTE_HEAT_SPLIT } from '../constants/defaults';

/**
 * Calculate fuel energy input from brake power and efficiency.
 * P_fuel = P_engine / η_engine
 */
export function calcFuelPower(enginePower: number, efficiency: number): number {
  if (efficiency <= 0 || efficiency > 100) return 0;
  return enginePower / (efficiency / 100);
}

/**
 * Calculate total waste heat.
 * Q_waste = P_fuel - P_engine
 */
export function calcWasteHeat(fuelPower: number, enginePower: number): number {
  return fuelPower - enginePower;
}

/**
 * Get heat rejection factor K_rad based on engine type and duty cycle.
 */
export function getKRad(engineType: string, dutyCycle: string): number {
  const key = `${engineType}_${dutyCycle}`;
  return HEAT_REJECTION_FACTORS[key] ?? 0.65;
}

/**
 * Calculate radiator heat rejection.
 * Method A: User-specified value
 * Method B: Q_rad = P_engine × K_rad
 */
export function calcRadiatorHeatRejection(
  engine: EngineInputs,
  dutyCycle: string
): number {
  if (engine.heatRejectionMethod !== 'estimated' && engine.specifiedHeatRejection > 0) {
    return engine.specifiedHeatRejection;
  }
  const kRad = getKRad(engine.engineType, dutyCycle);
  return engine.maxPower * kRad;
}

/**
 * Full heat rejection analysis.
 */
export function calculateHeatRejection(
  engine: EngineInputs,
  _environment: EnvironmentInputs,
  dutyCycle: string
): HeatRejectionResults {
  const fuelPower = calcFuelPower(engine.maxPower, engine.efficiency);
  const wasteHeat = calcWasteHeat(fuelPower, engine.maxPower);
  const split = WASTE_HEAT_SPLIT[engine.engineType] ?? WASTE_HEAT_SPLIT.diesel;

  const kRad = getKRad(engine.engineType, dutyCycle);
  const radiatorHeatRejection = calcRadiatorHeatRejection(engine, dutyCycle);

  return {
    fuelPower,
    wasteHeat,
    radiatorHeatRejection,
    exhaustHeat: wasteHeat * split.exhaust,
    oilHeat: wasteHeat * split.oil,
    radiationLoss: wasteHeat * split.radiation,
    kRad,
  };
}
