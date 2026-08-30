// ═══════════════════════════════════════════════════════════════
// Design Validation Checks
// ═══════════════════════════════════════════════════════════════

import type { ValidationCheck, ValidationStatus, CoolingModuleResults, CalculatorState } from '../types';

/**
 * Run all design validation checks (§25).
 */
export function runValidationChecks(
  results: CoolingModuleResults,
  state: CalculatorState
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  // 1. Thermal capacity
  checks.push({
    id: 'thermal_capacity',
    name: 'Thermal Capacity',
    category: 'Thermal',
    status: results.thermalMargin.status,
    value: results.radiatorSizing.calculatedHeatRejection.toFixed(1),
    limit: results.heatRejection.radiatorHeatRejection.toFixed(1),
    unit: 'kW',
    message: results.thermalMargin.margin >= 10
      ? 'Radiator capacity meets heat rejection requirement.'
      : results.thermalMargin.margin >= 0
        ? 'Radiator capacity marginally meets requirement.'
        : 'Radiator capacity insufficient for heat rejection requirement.',
    recommendation: results.thermalMargin.margin < 10 ? 'Increase radiator size or airflow.' : undefined,
  });

  // 2. Coolant flow
  const flowStatus: ValidationStatus = results.coolantFlow.volumetricFlow > 0 ? 'pass' : 'fail';
  checks.push({
    id: 'coolant_flow',
    name: 'Coolant Flow Rate',
    category: 'Coolant',
    status: flowStatus,
    value: results.coolantFlow.volumetricFlow.toFixed(1),
    limit: '> 0',
    unit: 'L/min',
    message: flowStatus === 'pass' ? 'Coolant flow rate is adequate.' : 'No coolant flow calculated.',
  });

  // 3. Coolant velocity
  const velStatus: ValidationStatus =
    results.coolantFlow.velocity > 3 ? 'warning' :
      results.coolantFlow.velocity > 0.5 ? 'pass' : 'warning';
  checks.push({
    id: 'coolant_velocity',
    name: 'Coolant Velocity',
    category: 'Coolant',
    status: velStatus,
    value: results.coolantFlow.velocity.toFixed(2),
    limit: '0.5–3.0',
    unit: 'm/s',
    message: velStatus === 'pass'
      ? 'Coolant velocity within acceptable range.'
      : 'Coolant velocity outside recommended range (0.5–3.0 m/s).',
    recommendation: results.coolantFlow.velocity > 3 ? 'Increase tube cross-section or reduce flow rate.' : undefined,
  });

  // 4. Airflow
  const airflowOK = results.airSide.airVolumetricFlow > 0;
  checks.push({
    id: 'airflow',
    name: 'Airflow',
    category: 'Air System',
    status: airflowOK ? 'pass' : 'fail',
    value: results.airSide.airVolumetricFlow.toFixed(0),
    limit: '> 0',
    unit: 'm³/h',
    message: airflowOK ? 'Required airflow calculated successfully.' : 'Unable to calculate airflow.',
  });

  // 5. Fan capability
  const fanPressureOK = results.fan.fanPressure >= results.pressureDrop.totalModuleAir;
  checks.push({
    id: 'fan_capability',
    name: 'Fan Pressure Capability',
    category: 'Fan',
    status: fanPressureOK ? 'pass' : 'warning',
    value: results.fan.fanPressure.toFixed(0),
    limit: results.pressureDrop.totalModuleAir.toFixed(0),
    unit: 'Pa',
    message: fanPressureOK
      ? 'Fan pressure rise sufficient to overcome system resistance.'
      : 'Fan may not provide sufficient pressure to overcome system resistance.',
    recommendation: !fanPressureOK ? 'Increase fan RPM, diameter, or blade pitch.' : undefined,
  });

  // 6. Fan power
  const fanPowerOK = results.fan.motorPower <= state.fan.maxPower || state.fan.maxPower <= 0;
  checks.push({
    id: 'fan_power',
    name: 'Fan Power',
    category: 'Fan',
    status: fanPowerOK ? 'pass' : 'warning',
    value: results.fan.motorPower.toFixed(2),
    limit: state.fan.maxPower.toFixed(2),
    unit: 'kW',
    message: fanPowerOK
      ? 'Fan power within available capacity.'
      : 'Fan power exceeds available capacity.',
    recommendation: !fanPowerOK ? 'Consider larger/more efficient fan motor or reduce system resistance.' : undefined,
  });

  // 7. Radiator coolant pressure drop
  const coolantDPok = results.pressureDrop.radiatorCoolant <= state.coolant.maxPressureDrop;
  checks.push({
    id: 'radiator_dp',
    name: 'Radiator Coolant ΔP',
    category: 'Pressure Drop',
    status: coolantDPok ? 'pass' : 'warning',
    value: results.pressureDrop.radiatorCoolant.toFixed(1),
    limit: state.coolant.maxPressureDrop.toFixed(1),
    unit: 'kPa',
    message: coolantDPok
      ? 'Coolant pressure drop within limits.'
      : 'Coolant pressure drop exceeds maximum allowable.',
    recommendation: !coolantDPok ? 'Increase tube size or reduce flow velocity.' : undefined,
  });

  // 8. CAC pressure drop
  if (state.cac.enabled) {
    const cacDPok = results.cac.pressureDrop <= state.cac.maxPressureDrop;
    checks.push({
      id: 'cac_dp',
      name: 'CAC Pressure Drop',
      category: 'Pressure Drop',
      status: cacDPok ? 'pass' : 'warning',
      value: results.cac.pressureDrop.toFixed(1),
      limit: state.cac.maxPressureDrop.toFixed(1),
      unit: 'kPa',
      message: cacDPok
        ? 'CAC pressure drop within limits.'
        : 'CAC pressure drop exceeds maximum allowable.',
    });
  }

  // 9. Packaging (frontal area)
  const maxFrontalArea = (state.vehicle.width / 1000) * 0.75; // ~75% of vehicle width
  const packagingOK = results.airSide.frontalArea <= maxFrontalArea * 0.9; // 90% of max
  checks.push({
    id: 'packaging',
    name: 'Packaging',
    category: 'Packaging',
    status: packagingOK ? 'pass' : 'warning',
    value: results.airSide.frontalArea.toFixed(3),
    limit: (maxFrontalArea * 0.9).toFixed(3),
    unit: 'm²',
    message: packagingOK
      ? 'Radiator fits within vehicle packaging envelope.'
      : 'Radiator frontal area may exceed available packaging space.',
    recommendation: !packagingOK ? 'Increase core thickness instead of frontal area, or use multi-pass design.' : undefined,
  });

  // 10. Ambient temperature
  const ambOK = state.environment.ambientTemp <= 55;
  checks.push({
    id: 'ambient_temp',
    name: 'Ambient Temperature',
    category: 'Environment',
    status: ambOK ? 'pass' : 'warning',
    value: state.environment.ambientTemp.toString(),
    limit: '55',
    unit: '°C',
    message: ambOK
      ? 'Design ambient temperature within normal range.'
      : 'Extreme ambient temperature. Verify design duty cycle.',
  });

  // 11. Altitude
  const altOK = state.environment.altitude <= 3000;
  checks.push({
    id: 'altitude',
    name: 'Altitude',
    category: 'Environment',
    status: altOK ? 'pass' : 'warning',
    value: state.environment.altitude.toString(),
    limit: '3000',
    unit: 'm',
    message: altOK
      ? 'Operating altitude within normal design range.'
      : 'High altitude: significant air density reduction. Verify fan sizing.',
  });

  // 12. Thermal margin
  checks.push({
    id: 'thermal_margin',
    name: 'Thermal Safety Margin',
    category: 'Thermal',
    status: results.thermalMargin.margin >= 15 ? 'pass' :
      results.thermalMargin.margin >= 5 ? 'warning' : 'fail',
    value: results.thermalMargin.margin.toFixed(1),
    limit: '≥ 15',
    unit: '%',
    message: results.thermalMargin.message,
  });

  // 13. Component temperature limits
  const tempOK = state.engine.coolantOutletTemp <= state.engine.maxCoolantTemp;
  checks.push({
    id: 'temp_limits',
    name: 'Coolant Temperature Limit',
    category: 'Thermal',
    status: tempOK ? 'pass' : 'fail',
    value: state.engine.coolantOutletTemp.toString(),
    limit: state.engine.maxCoolantTemp.toString(),
    unit: '°C',
    message: tempOK
      ? 'Coolant temperature within engine limits.'
      : 'Coolant temperature exceeds engine maximum allowable temperature!',
    recommendation: !tempOK ? 'Increase cooling capacity or reduce engine coolant outlet temperature.' : undefined,
  });

  return checks;
}

/**
 * Get overall design status from validation checks.
 */
export function getOverallStatus(checks: ValidationCheck[]): ValidationStatus {
  if (checks.some(c => c.status === 'fail')) return 'fail';
  if (checks.some(c => c.status === 'warning')) return 'warning';
  return 'pass';
}
