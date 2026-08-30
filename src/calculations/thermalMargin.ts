// ═══════════════════════════════════════════════════════════════
// Thermal Margin Calculation
// ═══════════════════════════════════════════════════════════════

import type { ThermalMarginResult, ValidationStatus } from '../types';

/**
 * Calculate thermal safety margin.
 * Margin = (Q_available - Q_required) / Q_required × 100
 */
export function calculateThermalMargin(
  availableCapacity: number,  // kW
  requiredCapacity: number    // kW
): ThermalMarginResult {
  if (requiredCapacity <= 0) {
    return {
      requiredCapacity,
      availableCapacity,
      margin: 100,
      status: 'pass',
      message: 'No heat rejection required.',
    };
  }

  const margin = ((availableCapacity - requiredCapacity) / requiredCapacity) * 100;

  let status: ValidationStatus;
  let message: string;

  if (margin >= 15) {
    status = 'pass';
    message = `Adequate thermal margin: ${margin.toFixed(1)}%. Cooling system meets requirements with sufficient safety factor.`;
  } else if (margin >= 5) {
    status = 'warning';
    message = `Marginal thermal margin: ${margin.toFixed(1)}%. Consider increasing radiator capacity for additional safety.`;
  } else if (margin >= 0) {
    status = 'warning';
    message = `Low thermal margin: ${margin.toFixed(1)}%. Cooling system barely meets requirements. Recommend increasing capacity.`;
  } else {
    status = 'fail';
    message = `Cooling deficit: ${Math.abs(margin).toFixed(1)}%. System cannot meet heat rejection requirements.`;
  }

  return {
    requiredCapacity,
    availableCapacity,
    margin,
    status,
    message,
  };
}

/**
 * Get recommended actions for insufficient cooling.
 */
export function getRecommendedActions(margin: number): string[] {
  if (margin >= 15) return [];

  const actions: string[] = [];
  if (margin < 0) {
    actions.push('Increase radiator frontal area');
    actions.push('Increase core thickness or add tube rows');
    actions.push('Increase fan diameter or add additional fan');
    actions.push('Increase fan speed');
    actions.push('Reduce air-side pressure drop (check for blockage/restriction)');
    actions.push('Review coolant flow rate');
  } else if (margin < 5) {
    actions.push('Consider increasing radiator size for additional safety margin');
    actions.push('Verify fan shroud seal effectiveness');
    actions.push('Check for air-side flow restrictions');
  } else {
    actions.push('Monitor system closely during worst-case conditions');
    actions.push('Consider adding thermal margin for long-term reliability');
  }

  return actions;
}
