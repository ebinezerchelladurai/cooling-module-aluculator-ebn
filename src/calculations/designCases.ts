// ═══════════════════════════════════════════════════════════════
// Design Cases & Worst-Case Identification
// ═══════════════════════════════════════════════════════════════

import type { DesignCase, CalculatorState } from '../types';
import { calculateHeatRejection } from './heatRejection';
import { calcPressureFromAltitude, calcAirDensity } from './airSide';

/**
 * Evaluate a single design case and return severity index.
 * Higher index = more severe thermal condition.
 */
export function evaluateDesignCase(
  designCase: DesignCase,
  state: CalculatorState
): number {
  // Effective engine power at specified load
  const effectivePower = state.engine.maxPower * (designCase.engineLoad / 100);

  // Air density at case altitude
  const pressure = designCase.altitude > 0
    ? calcPressureFromAltitude(designCase.altitude)
    : state.environment.atmosphericPressure;
  const airDensity = calcAirDensity(pressure, designCase.ambientTemp);

  // Heat rejection requirement
  const hr = calculateHeatRejection(
    { ...state.engine, maxPower: effectivePower },
    { ...state.environment, ambientTemp: designCase.ambientTemp },
    state.vehicle.dutyCycle
  );

  // Available cooling (simplified: proportional to air density × speed)
  const coolingAbility = airDensity * Math.max(designCase.vehicleSpeed, 5);

  // Severity = heat load / cooling ability
  // Higher ambient, higher altitude, lower speed, higher load = more severe
  const severity = hr.radiatorHeatRejection / coolingAbility;

  return severity;
}

/**
 * Find the worst (most thermally severe) design case.
 */
export function findWorstCase(
  designCases: DesignCase[],
  state: CalculatorState
): DesignCase | null {
  if (designCases.length === 0) return null;

  let worstCase = designCases[0];
  let worstSeverity = -Infinity;

  for (const dc of designCases) {
    const severity = evaluateDesignCase(dc, state);
    if (severity > worstSeverity) {
      worstSeverity = severity;
      worstCase = dc;
    }
  }

  return worstCase;
}

/**
 * Rank all design cases by severity.
 */
export function rankDesignCases(
  designCases: DesignCase[],
  state: CalculatorState
): Array<{ designCase: DesignCase; severity: number; rank: number }> {
  const evaluated = designCases.map(dc => ({
    designCase: dc,
    severity: evaluateDesignCase(dc, state),
    rank: 0,
  }));

  evaluated.sort((a, b) => b.severity - a.severity);
  evaluated.forEach((e, i) => { e.rank = i + 1; });

  return evaluated;
}
