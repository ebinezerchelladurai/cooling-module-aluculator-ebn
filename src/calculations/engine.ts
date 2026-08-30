// ═══════════════════════════════════════════════════════════════
// Main Calculation Engine — Orchestrates all sub-calculations
// ═══════════════════════════════════════════════════════════════

import type { CalculatorState, CoolingModuleResults } from '../types';
import { calculateHeatRejection } from './heatRejection';
import { calculateCoolantFlow, getCoolantProperties } from './coolantFlow';
import { calculateAirSide, calcPressureFromAltitude, calcAirDensity } from './airSide';
import { calculateRadiatorSizing, generateConfigurations } from './radiatorSizing';
import { calculateFan } from './fanCalc';
import { calculateCAC } from './cacCalc';
import { calculateTransmissionCooler, calculateEngineOilCooler, getCondenserHeatRejection } from './auxiliaryCalc';
import { calculatePressureDrops } from './pressureDrop';
import { calculateStackedHX } from './stackedHX';
import { calculateThermalMargin } from './thermalMargin';
import { findWorstCase } from './designCases';
import { runValidationChecks, getOverallStatus } from './validation';

/**
 * Run the complete cooling module calculation.
 */
export function runCalculation(state: CalculatorState): CoolingModuleResults {
  // 1. Heat rejection
  const heatRejection = calculateHeatRejection(
    state.engine,
    state.environment,
    state.vehicle.dutyCycle
  );

  // 2. Auxiliary coolers
  const transmissionCooler = calculateTransmissionCooler(state.auxiliary.transmissionCooler);
  const engineOilCooler = calculateEngineOilCooler(state.auxiliary.engineOilCooler);
  const condenserHeat = getCondenserHeatRejection(state.auxiliary.condenser);

  // 3. CAC
  const pressure = state.environment.altitude > 0
    ? calcPressureFromAltitude(state.environment.altitude)
    : state.environment.atmosphericPressure;
  const airDensity = calcAirDensity(pressure, state.environment.ambientTemp);

  const cac = calculateCAC(state.cac, state.environment.ambientTemp, airDensity);

  // 4. Air-side calculation (initial, using ambient)
  const airSide = calculateAirSide(
    heatRejection.radiatorHeatRejection,
    state.environment,
    state.coolant.inletTemp,
    state.coolant.outletTemp
  );

  // 5. Stacked HX model — compute effective air inlet temperatures
  const stackedHX = calculateStackedHX(
    state.environment.ambientTemp,
    airSide.airMassFlow,
    condenserHeat,
    cac.heatRejection,
    heatRejection.radiatorHeatRejection,
    engineOilCooler.heatRejection + transmissionCooler.heatRejection
  );

  // 6. Coolant properties & flow
  const coolantProps = getCoolantProperties(state.coolant.coolantType);
  const coolantFlow = calculateCoolantFlow(heatRejection.radiatorHeatRejection, state.coolant);

  // 7. Radiator sizing — use effective air inlet temp from stacked HX
  const effectiveAirInlet = stackedHX.effectiveRadiatorAirInlet;
  const radiatorSizing = calculateRadiatorSizing(
    heatRejection.radiatorHeatRejection,
    state.radiator,
    state.coolant.inletTemp,
    state.coolant.outletTemp,
    effectiveAirInlet
  );

  // 8. Pressure drops
  const tubeArea = state.radiator.tubeRows *
    Math.floor(state.radiator.coreHeight / state.radiator.tubePitch) *
    (state.radiator.tubeWidth / 1000) * (state.radiator.tubeHeight / 1000);
  const coolantVelocity = tubeArea > 0
    ? (coolantFlow.volumetricFlow / 60000) / tubeArea
    : 1.5;

  coolantFlow.velocity = coolantVelocity;

  const pressureDrop = calculatePressureDrops(
    state.radiator,
    coolantProps.density,
    coolantVelocity,
    airDensity,
    airSide.airVelocity,
    state.cac.enabled,
    state.auxiliary.condenser.enabled
  );

  // 9. Fan calculation
  const fan = calculateFan(
    state.fan,
    airSide.airVolumetricFlow,
    pressureDrop.totalModuleAir,
    airDensity,
    airSide.frontalArea
  );

  // 10. Thermal margin
  const thermalMargin = calculateThermalMargin(
    radiatorSizing.calculatedHeatRejection,
    heatRejection.radiatorHeatRejection
  );

  // 11. Total heat rejection
  const totalHeatRejection =
    heatRejection.radiatorHeatRejection +
    cac.heatRejection +
    transmissionCooler.heatRejection +
    engineOilCooler.heatRejection +
    condenserHeat;

  // 12. Generate configurations (also using effective air inlet)
  const configurations = generateConfigurations(
    heatRejection.radiatorHeatRejection,
    state.radiator,
    state.coolant.inletTemp,
    state.coolant.outletTemp,
    effectiveAirInlet,
    airDensity
  );

  // 13. Find worst case
  const worstCase = findWorstCase(state.designCases, state);

  // Build results
  const results: CoolingModuleResults = {
    heatRejection,
    coolantFlow,
    airSide,
    radiatorSizing,
    fan,
    cac,
    pressureDrop,
    thermalMargin,
    transmissionCooler,
    engineOilCooler,
    stackedHX,
    totalHeatRejection,
    designStatus: 'pass',
    validationChecks: [],
    worstCase,
    configurations,
    designLevel: state.designLevel,
    timestamp: new Date().toISOString(),
  };

  // 14. Run validation
  results.validationChecks = runValidationChecks(results, state);
  results.designStatus = getOverallStatus(results.validationChecks);

  return results;
}
