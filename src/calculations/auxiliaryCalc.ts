// ═══════════════════════════════════════════════════════════════
// Auxiliary Cooler Calculations
// ═══════════════════════════════════════════════════════════════

import type {
  AuxiliaryInputs, TransmissionCoolerResults,
  EngineOilCoolerResults, CondenserInputs
} from '../types';

/**
 * Calculate transmission oil cooler heat rejection.
 * Q_oil = ṁ × Cp × ΔT
 */
export function calculateTransmissionCooler(
  inputs: AuxiliaryInputs['transmissionCooler']
): TransmissionCoolerResults {
  if (!inputs.enabled) {
    return { heatRejection: 0, oilFlow: 0, outletTemp: 0, pressureDrop: 0 };
  }

  // Heat generated = Power × (1 - efficiency/100)
  const heatGenerated = inputs.transmissionPower * (1 - inputs.transmissionEfficiency / 100);

  // Or from oil flow: Q = ṁ × Cp × ΔT
  const oilDensity = 860; // kg/m³ typical ATF
  const massFlow = (inputs.oilFlowRate / 60000) * oilDensity; // kg/s
  const deltaT = inputs.oilInletTemp - inputs.oilOutletTemp;
  const heatFromFlow = (massFlow * inputs.oilCp * deltaT) / 1000; // kW

  const heatRejection = Math.max(heatGenerated, heatFromFlow);

  // Pressure drop estimate
  const pressureDrop = 15 + heatRejection * 0.3; // kPa rough estimate

  return {
    heatRejection,
    oilFlow: inputs.oilFlowRate,
    outletTemp: inputs.oilOutletTemp,
    pressureDrop,
  };
}

/**
 * Calculate engine oil cooler heat rejection.
 * Q_oil = ṁ × Cp × (T_in - T_out)
 */
export function calculateEngineOilCooler(
  inputs: AuxiliaryInputs['engineOilCooler']
): EngineOilCoolerResults {
  if (!inputs.enabled) {
    return { heatRejection: 0, oilFlow: 0, outletTemp: 0, pressureDrop: 0 };
  }

  const oilDensity = 870; // kg/m³ typical engine oil
  const massFlow = (inputs.oilFlowRate / 60000) * oilDensity;
  const deltaT = inputs.oilInletTemp - inputs.oilOutletTemp;
  const heatRejection = (massFlow * inputs.oilCp * deltaT) / 1000; // kW

  const pressureDrop = 20 + heatRejection * 0.4;

  return {
    heatRejection,
    oilFlow: inputs.oilFlowRate,
    outletTemp: inputs.oilOutletTemp,
    pressureDrop,
  };
}

/**
 * Get condenser heat rejection (user-specified).
 */
export function getCondenserHeatRejection(condenser: CondenserInputs): number {
  if (!condenser.enabled) return 0;
  return condenser.coolingCapacity;
}
