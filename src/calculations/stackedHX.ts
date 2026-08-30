// ═══════════════════════════════════════════════════════════════
// Stacked Heat Exchanger Model
// ═══════════════════════════════════════════════════════════════

// Models the fact that upstream HX's raise air temperature for downstream ones.
// Airflow order: Condenser → CAC → Radiator → Oil Cooler

import type { StackedHXResult } from '../types';
import { AIR_PROPERTIES } from '../constants/defaults';

/**
 * Calculate air temperature rise through a heat exchanger.
 * ΔT_air = Q / (ṁ_air × Cp_air)
 */
function airTempRise(
  heatRejection: number, // kW
  airMassFlow: number    // kg/s
): number {
  if (airMassFlow <= 0) return 0;
  return (heatRejection * 1000) / (airMassFlow * AIR_PROPERTIES.specificHeat);
}

/**
 * Calculate stacked heat exchanger air temperatures.
 * Models the serial arrangement: Condenser → CAC → Radiator → Oil Cooler
 */
export function calculateStackedHX(
  ambientTemp: number,
  airMassFlow: number,          // kg/s
  condenserHeatRejection: number, // kW
  cacHeatRejection: number,       // kW
  radiatorHeatRejection: number,  // kW
  oilCoolerHeatRejection: number  // kW
): StackedHXResult {
  // After condenser
  const dtCondenser = airTempRise(condenserHeatRejection, airMassFlow);
  const airTempAfterCondenser = ambientTemp + dtCondenser;

  // After CAC
  const dtCAC = airTempRise(cacHeatRejection, airMassFlow);
  const airTempAfterCAC = airTempAfterCondenser + dtCAC;

  // After Radiator (this is the effective inlet temp for the radiator)
  const dtRadiator = airTempRise(radiatorHeatRejection, airMassFlow);
  const airTempAfterRadiator = airTempAfterCAC + dtRadiator;

  // After Oil Cooler
  const dtOil = airTempRise(oilCoolerHeatRejection, airMassFlow);
  const airTempAfterOilCooler = airTempAfterRadiator + dtOil;

  return {
    airTempAfterCondenser,
    airTempAfterCAC,
    airTempAfterRadiator,
    airTempAfterOilCooler,
    effectiveRadiatorAirInlet: airTempAfterCAC,
    effectiveCACairInlet: airTempAfterCondenser,
  };
}
