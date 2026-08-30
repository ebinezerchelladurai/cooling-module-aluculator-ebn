// ═══════════════════════════════════════════════════════════════
// Design Optimization (Parametric Sweep)
// ═══════════════════════════════════════════════════════════════

import type { CalculatorState, RadiatorConfiguration } from '../types';
import { generateConfigurations } from './radiatorSizing';
import { calcPressureFromAltitude, calcAirDensity } from './airSide';
import { calculateHeatRejection } from './heatRejection';

/**
 * Run optimization: parametric sweep over radiator dimensions.
 * Returns scored configurations sorted by overall merit.
 */
export function runOptimization(state: CalculatorState): RadiatorConfiguration[] {
  const hr = calculateHeatRejection(state.engine, state.environment, state.vehicle.dutyCycle);
  const requiredHeatRejection = hr.radiatorHeatRejection;

  const pressure = state.environment.altitude > 0
    ? calcPressureFromAltitude(state.environment.altitude)
    : state.environment.atmosphericPressure;
  const airDensity = calcAirDensity(pressure, state.environment.ambientTemp);

  const configs = generateConfigurations(
    requiredHeatRejection,
    state.radiator,
    state.coolant.inletTemp,
    state.coolant.outletTemp,
    state.environment.ambientTemp,
    airDensity
  );

  return configs;
}
