// ═══════════════════════════════════════════════════════════════
// Fan Calculations
// ═══════════════════════════════════════════════════════════════

import type { FanInputs, FanResults, FanControlPoint } from '../types';
import { DEFAULT_FAN_CONTROL } from '../constants/defaults';

/**
 * Calculate required fan airflow with fan/shroud losses.
 * V_fan_required = V_air / (η_fan × η_shroud)
 */
export function calcFanAirflowRequired(
  requiredAirflow: number,   // m³/h
  fanEfficiency: number,
  shroudEfficiency: number
): number {
  const eff = fanEfficiency * shroudEfficiency;
  if (eff <= 0) return requiredAirflow;
  return requiredAirflow / eff;
}

/**
 * Calculate fan pressure rise capability (simplified).
 * Based on fan diameter, RPM, and air density.
 */
export function calcFanPressure(
  diameter: number, // mm
  rpm: number,
  airDensity: number
): number {
  // Simplified fan pressure rise: ΔP ∝ ρ × (π×D×N)²
  const D = diameter / 1000; // m
  const tipSpeed = Math.PI * D * (rpm / 60); // m/s
  // Fan pressure coefficient ~0.1–0.3 for axial fans
  const pressureCoeff = 0.15;
  return pressureCoeff * airDensity * tipSpeed * tipSpeed; // Pa
}

/**
 * Calculate fan shaft power.
 * P_fan = ΔP × Q / η_fan
 */
export function calcFanShaftPower(
  pressureDrop: number, // Pa (total system)
  airflow: number,      // m³/h
  fanEfficiency: number
): number {
  if (fanEfficiency <= 0) return 0;
  return (pressureDrop * airflow / 3600) / (fanEfficiency * 1000); // kW
}

/**
 * Calculate electrical power for electric fans.
 * P_electrical = P_fan / η_motor
 */
export function calcElectricalPower(
  shaftPower: number,    // kW
  motorEfficiency: number
): number {
  if (motorEfficiency <= 0) return shaftPower;
  return shaftPower / motorEfficiency;
}

/**
 * Estimate recommended fan diameter based on frontal area.
 */
export function estimateFanDiameter(frontalArea: number): number {
  // Fan should cover ~60-80% of frontal area
  const fanArea = frontalArea * 0.7;
  const diameter = Math.sqrt(4 * fanArea / Math.PI) * 1000; // mm
  // Round to nearest 50mm
  return Math.round(diameter / 50) * 50;
}

/**
 * Estimate required fan RPM for given airflow.
 */
export function estimateFanRPM(
  requiredAirflow: number,  // m³/h
  fanDiameter: number,      // mm
  _fanEfficiency: number
): number {
  const D = fanDiameter / 1000;
  // Flow coefficient ~0.3 for typical axial fans
  const flowCoeff = 0.3;
  const airflowM3s = requiredAirflow / 3600;

  // Q = φ × π × D² / 4 × V_tip = φ × π × D² / 4 × π × D × N/60
  // N = Q × 60 / (φ × π² × D³ / 4)
  const rpm = (airflowM3s * 60) / (flowCoeff * Math.PI * Math.PI * D * D * D / 4);
  return Math.round(rpm / 50) * 50; // Round to nearest 50
}

/**
 * Generate fan control strategy.
 */
export function generateFanControlStrategy(
  controlTemps: number[],
  controlSpeeds: number[]
): FanControlPoint[] {
  if (controlTemps.length === 0) return DEFAULT_FAN_CONTROL;

  const labels = ['Fan OFF', 'Low Speed', 'Medium Speed', 'High Speed', 'Full Speed', 'Emergency'];
  return controlTemps.map((temp, i) => ({
    coolantTemp: temp,
    fanSpeed: controlSpeeds[i] ?? 0,
    label: labels[i] ?? `Stage ${i + 1}`,
  }));
}

/**
 * Full fan calculation.
 */
export function calculateFan(
  fan: FanInputs,
  requiredAirflow: number, // m³/h
  systemPressureDrop: number, // Pa
  airDensity: number,
  frontalArea: number        // m²
): FanResults {
  const fanAirflow = calcFanAirflowRequired(requiredAirflow, fan.efficiency, fan.shroudEfficiency);

  let fanDiameter = fan.diameter;
  if (fanDiameter <= 0) {
    fanDiameter = estimateFanDiameter(frontalArea);
  }

  let fanRPM = fan.rpm;
  if (fanRPM <= 0) {
    fanRPM = estimateFanRPM(fanAirflow, fanDiameter, fan.efficiency);
  }

  const fanPressure = calcFanPressure(fanDiameter, fanRPM, airDensity);
  const shaftPower = calcFanShaftPower(systemPressureDrop, fanAirflow, fan.efficiency);
  const motorPower = fan.fanType === 'electric'
    ? calcElectricalPower(shaftPower, fan.motorEfficiency)
    : shaftPower;

  // Determine if multiple fans are needed
  let recommendedQuantity = fan.quantity;
  if (motorPower > fan.maxPower && fan.maxPower > 0) {
    recommendedQuantity = Math.ceil(motorPower / fan.maxPower);
  }

  const controlStrategy = generateFanControlStrategy(fan.controlTemps, fan.controlSpeeds);

  return {
    requiredAirflow: fanAirflow,
    fanDiameter,
    fanRPM,
    fanPressure,
    shaftPower,
    motorPower,
    recommendedQuantity,
    controlStrategy,
  };
}
