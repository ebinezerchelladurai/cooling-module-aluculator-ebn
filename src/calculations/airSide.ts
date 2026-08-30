// ═══════════════════════════════════════════════════════════════
// Air-Side Calculations
// ═══════════════════════════════════════════════════════════════

import type { EnvironmentInputs, AirSideResults } from '../types';
import { AIR_PROPERTIES } from '../constants/defaults';

/**
 * Calculate air density from pressure and temperature.
 * ρ = P / (R × T)
 */
export function calcAirDensity(
  pressureKPa: number,    // kPa
  temperatureC: number    // °C
): number {
  const T_K = temperatureC + 273.15;
  const P_Pa = pressureKPa * 1000;
  return P_Pa / (AIR_PROPERTIES.gasConstant * T_K);
}

/**
 * Estimate atmospheric pressure from altitude.
 * Barometric formula approximation.
 */
export function calcPressureFromAltitude(altitude: number): number {
  return AIR_PROPERTIES.standardPressure * Math.pow(1 - 2.25577e-5 * altitude, 5.25588);
}

/**
 * Calculate air mass flow required for heat rejection.
 * ṁ_a = Q_rad / (Cp_a × ΔT_a)
 */
export function calcAirMassFlow(
  heatRejection: number,  // kW
  specificHeat: number,   // J/(kg·K)
  deltaTAir: number       // °C
): number {
  if (deltaTAir <= 0 || specificHeat <= 0) return 0;
  return (heatRejection * 1000) / (specificHeat * deltaTAir);
}

/**
 * Calculate air volumetric flow.
 * V_a = ṁ_a / ρ_a → m³/h
 */
export function calcAirVolumetricFlow(
  massFlow: number,  // kg/s
  density: number    // kg/m³
): number {
  if (density <= 0) return 0;
  return (massFlow / density) * 3600; // m³/h
}

/**
 * Calculate required radiator frontal area for given air velocity.
 */
export function calcFrontalArea(
  volumetricFlow: number, // m³/h
  airVelocity: number     // m/s
): number {
  if (airVelocity <= 0) return 0;
  return volumetricFlow / (airVelocity * 3600);
}

/**
 * Calculate ram-air flow from vehicle speed.
 */
export function calcRamAirFlow(
  vehicleSpeedKmh: number,
  frontalArea: number,     // m²
  _airDensity: number      // kg/m³
): number {
  const vehicleSpeedMs = vehicleSpeedKmh / 3.6;
  // Volumetric flow = v × A (simplified; real capture is ~40–70% of frontal area)
  const captureEfficiency = 0.5;
  return vehicleSpeedMs * frontalArea * captureEfficiency * 3600; // m³/h
}

/**
 * Full air-side calculation.
 */
export function calculateAirSide(
  heatRejection: number,   // kW
  environment: EnvironmentInputs,
  coolantInletTemp: number, // °C
  coolantOutletTemp: number // °C
): AirSideResults {
  // Calculate air density with altitude correction
  const pressure = environment.altitude > 0
    ? calcPressureFromAltitude(environment.altitude)
    : environment.atmosphericPressure;

  const airDensity = calcAirDensity(pressure, environment.ambientTemp);

  // Air temperature rise: from ambient to some approach of coolant temperature
  // Typical air-side ΔT is about 60–80% of (coolant_avg − ambient)
  const coolantAvg = (coolantInletTemp + coolantOutletTemp) / 2;
  const maxDeltaT = coolantAvg - environment.ambientTemp;
  const deltaTAir = maxDeltaT * 0.65; // 65% approach

  const airMassFlow = calcAirMassFlow(heatRejection, AIR_PROPERTIES.specificHeat, deltaTAir);
  const airVolumetricFlow = calcAirVolumetricFlow(airMassFlow, airDensity);

  // Typical face velocity 3–8 m/s for truck radiators
  const targetVelocity = 5; // m/s default
  const frontalArea = calcFrontalArea(airVolumetricFlow, targetVelocity);
  const airVelocity = airVolumetricFlow > 0 && frontalArea > 0
    ? airVolumetricFlow / (frontalArea * 3600)
    : targetVelocity;

  const ramAirFlow = calcRamAirFlow(environment.vehicleSpeed, frontalArea, airDensity);

  return {
    airMassFlow,
    airVolumetricFlow,
    airDensity,
    frontalArea,
    airVelocity,
    ramAirFlow,
  };
}
