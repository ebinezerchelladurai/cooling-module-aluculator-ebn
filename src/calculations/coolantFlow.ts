// ═══════════════════════════════════════════════════════════════
// Coolant Flow Calculations
// ═══════════════════════════════════════════════════════════════

import type { CoolantInputs, CoolantFlowResults, CoolantProperties } from '../types';
import { COOLANT_PROPERTIES } from '../constants/defaults';

/**
 * Get coolant properties based on type.
 */
export function getCoolantProperties(coolantType: string): CoolantProperties {
  return COOLANT_PROPERTIES[coolantType] ?? COOLANT_PROPERTIES.eg_water_50;
}

/**
 * Calculate coolant mass flow rate.
 * ṁ = Q_rad / (Cp × ΔT)
 */
export function calcCoolantMassFlow(
  heatRejection: number, // kW
  specificHeat: number,  // J/(kg·K)
  deltaT: number         // °C
): number {
  if (deltaT <= 0 || specificHeat <= 0) return 0;
  return (heatRejection * 1000) / (specificHeat * deltaT); // kg/s
}

/**
 * Calculate coolant volumetric flow rate.
 * V = ṁ / ρ  → converted to L/min
 */
export function calcCoolantVolumetricFlow(
  massFlow: number,  // kg/s
  density: number    // kg/m³
): number {
  if (density <= 0) return 0;
  return (massFlow / density) * 1000 * 60; // L/min
}

/**
 * Calculate coolant velocity through tubes.
 */
export function calcCoolantVelocity(
  volumetricFlow: number, // L/min
  tubeArea: number         // m² (total cross-section of all tubes)
): number {
  if (tubeArea <= 0) return 0;
  return (volumetricFlow / 60000) / tubeArea; // m/s
}

/**
 * Full coolant flow calculation.
 */
export function calculateCoolantFlow(
  heatRejection: number, // kW
  coolant: CoolantInputs
): CoolantFlowResults {
  const props = getCoolantProperties(coolant.coolantType);
  const deltaT = Math.abs(coolant.outletTemp - coolant.inletTemp);

  // If user specified a flow rate, use it
  if (coolant.flowRate > 0) {
    const volumetricFlow = coolant.flowRate;
    const massFlow = (volumetricFlow / 60000) * props.density; // L/min → m³/s → kg/s
    return {
      massFlow,
      volumetricFlow,
      velocity: 0, // calculated later with radiator geometry
    };
  }

  const massFlow = calcCoolantMassFlow(heatRejection, props.specificHeat, deltaT);
  const volumetricFlow = calcCoolantVolumetricFlow(massFlow, props.density);

  return {
    massFlow,
    volumetricFlow,
    velocity: 0,
  };
}
