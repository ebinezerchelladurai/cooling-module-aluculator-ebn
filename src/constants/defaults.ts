// ═══════════════════════════════════════════════════════════════
// Default Values & Engineering Constants
// ═══════════════════════════════════════════════════════════════

import type {
  VehicleInputs, EngineInputs, EnvironmentInputs, CoolantInputs,
  RadiatorInputs, CACInputs, FanInputs, AuxiliaryInputs,
  DesignCase, FanControlPoint, CoolantProperties, TabDefinition
} from '../types';

// ── Vehicle Category Thresholds ─────────────────────────────
export const VEHICLE_CATEGORY_THRESHOLDS = [
  { maxGVW: 7500, category: 'light' as const, label: 'Light/Medium Truck' },
  { maxGVW: 16000, category: 'medium' as const, label: 'Medium Truck' },
  { maxGVW: 40000, category: 'heavy' as const, label: 'Heavy Truck' },
  { maxGVW: Infinity, category: 'heavy_duty' as const, label: 'Heavy-Duty / Special' },
];

// ── Heat Rejection Factors (K_rad) ──────────────────────────
// Q_rad = P_engine × K_rad
export const HEAT_REJECTION_FACTORS: Record<string, number> = {
  diesel_highway: 0.60,
  diesel_urban: 0.65,
  diesel_offroad: 0.70,
  diesel_mixed: 0.63,
  gasoline_highway: 0.70,
  gasoline_urban: 0.75,
  gasoline_offroad: 0.80,
  gasoline_mixed: 0.73,
  cng_highway: 0.65,
  cng_urban: 0.70,
  cng_offroad: 0.75,
  cng_mixed: 0.68,
  lng_highway: 0.63,
  lng_urban: 0.68,
  lng_offroad: 0.73,
  lng_mixed: 0.66,
  hybrid_highway: 0.50,
  hybrid_urban: 0.55,
  hybrid_offroad: 0.60,
  hybrid_mixed: 0.53,
};

// ── Waste Heat Distribution ─────────────────────────────────
// Fraction of total waste heat going to each path
export const WASTE_HEAT_SPLIT = {
  diesel: { coolant: 0.30, exhaust: 0.40, oil: 0.05, radiation: 0.03, cac: 0.22 },
  gasoline: { coolant: 0.33, exhaust: 0.38, oil: 0.05, radiation: 0.04, cac: 0.20 },
  cng: { coolant: 0.32, exhaust: 0.37, oil: 0.05, radiation: 0.04, cac: 0.22 },
  lng: { coolant: 0.31, exhaust: 0.38, oil: 0.05, radiation: 0.04, cac: 0.22 },
  hybrid: { coolant: 0.28, exhaust: 0.42, oil: 0.05, radiation: 0.05, cac: 0.20 },
};

// ── Coolant Properties Lookup ───────────────────────────────
// Properties at typical operating temperature (~90°C)
export const COOLANT_PROPERTIES: Record<string, CoolantProperties> = {
  water: {
    density: 965,        // kg/m³ at 90°C
    specificHeat: 4205,  // J/(kg·K)
    viscosity: 0.000315, // Pa·s
    conductivity: 0.675, // W/(m·K)
  },
  eg_water_50: {
    density: 1040,
    specificHeat: 3500,
    viscosity: 0.0008,
    conductivity: 0.42,
  },
  eg_water_60: {
    density: 1055,
    specificHeat: 3300,
    viscosity: 0.001,
    conductivity: 0.39,
  },
  pg_water_50: {
    density: 1020,
    specificHeat: 3560,
    viscosity: 0.0009,
    conductivity: 0.38,
  },
};

// ── Air Properties ──────────────────────────────────────────
export const AIR_PROPERTIES = {
  specificHeat: 1006,    // J/(kg·K)
  gasConstant: 287.058,  // J/(kg·K) for dry air
  standardPressure: 101.325, // kPa
  standardDensity: 1.225, // kg/m³ at sea level, 15°C
};

// ── Overall Heat Transfer Coefficients (typical) ────────────
export const TYPICAL_U_VALUES = {
  radiator_louvered: 45,     // W/(m²·K)
  radiator_plain: 35,
  radiator_wavy: 40,
  radiator_offset_strip: 50,
  cac: 55,
  condenser: 40,
  oil_cooler_water: 60,
  oil_cooler_air: 30,
};

// ── Pressure Drop Coefficients ──────────────────────────────
export const PRESSURE_DROP_COEFFICIENTS = {
  radiator_coolant_friction: 0.025,  // Darcy friction factor (typical)
  radiator_air_K: 25,               // Air-side loss coefficient
  cac_air_K: 20,
  condenser_air_K: 15,
  oil_cooler_K: 30,
};

// ── Tab Definitions ─────────────────────────────────────────
export const TABS: TabDefinition[] = [
  { id: 0, label: 'Vehicle', icon: '①', shortLabel: 'Vehicle' },
  { id: 1, label: 'Engine', icon: '②', shortLabel: 'Engine' },
  { id: 2, label: 'Environment', icon: '③', shortLabel: 'Environ' },
  { id: 3, label: 'Coolant', icon: '④', shortLabel: 'Coolant' },
  { id: 4, label: 'Radiator', icon: '⑤', shortLabel: 'Radiator' },
  { id: 5, label: 'CAC', icon: '⑥', shortLabel: 'CAC' },
  { id: 6, label: 'Fan', icon: '⑦', shortLabel: 'Fan' },
  { id: 7, label: 'Auxiliary', icon: '⑧', shortLabel: 'Aux' },
  { id: 8, label: 'Results', icon: '⑨', shortLabel: 'Results' },
  { id: 9, label: 'Report', icon: '⑩', shortLabel: 'Report' },
  { id: 10, label: 'Validation', icon: '⑪', shortLabel: 'Valid.' },
  { id: 11, label: 'Optimization', icon: '⑫', shortLabel: 'Optim.' },
];

// ── Default Fan Control Strategy ────────────────────────────
export const DEFAULT_FAN_CONTROL: FanControlPoint[] = [
  { coolantTemp: 85, fanSpeed: 0, label: 'Fan OFF' },
  { coolantTemp: 88, fanSpeed: 30, label: 'Low Speed' },
  { coolantTemp: 92, fanSpeed: 50, label: 'Medium Speed' },
  { coolantTemp: 96, fanSpeed: 75, label: 'High Speed' },
  { coolantTemp: 100, fanSpeed: 100, label: 'Full Speed' },
];

// ── Default Design Cases ────────────────────────────────────
export const DEFAULT_DESIGN_CASES: DesignCase[] = [
  { id: 'case1', name: 'Standard', ambientTemp: 40, altitude: 0, vehicleSpeed: 60, engineLoad: 100, description: 'Standard operating conditions' },
  { id: 'case2', name: 'High Altitude', ambientTemp: 35, altitude: 2500, vehicleSpeed: 40, engineLoad: 100, description: 'High altitude operation' },
  { id: 'case3', name: 'Extreme Grade', ambientTemp: 45, altitude: 1500, vehicleSpeed: 15, engineLoad: 100, description: 'Maximum grade climbing' },
  { id: 'case4', name: 'Low Speed', ambientTemp: 50, altitude: 0, vehicleSpeed: 5, engineLoad: 100, description: 'Low speed / high load (traffic, job site)' },
];

// ── Default Inputs ──────────────────────────────────────────
export const DEFAULT_VEHICLE: VehicleInputs = {
  vehicleType: 'heavy',
  gvw: 40000,
  payload: 25000,
  length: 12000,
  width: 2500,
  height: 4000,
  maxSpeed: 120,
  typicalSpeed: 80,
  gradeability: 30,
  maxGrade: 12,
  dutyCycle: 'highway',
  engineLocation: 'front',
  coolingModuleLocation: 'front',
};

export const DEFAULT_ENGINE: EngineInputs = {
  engineType: 'diesel',
  maxPower: 320,
  ratedSpeed: 1800,
  maxTorque: 2100,
  maxTorqueSpeed: 1100,
  displacement: 12.8,
  cylinders: 6,
  aspiration: 'turbo_cac',
  fuelConsumption: 195,
  efficiency: 42,
  maxCoolantTemp: 105,
  normalCoolantTemp: 90,
  coolantInletTemp: 85,
  coolantOutletTemp: 95,
  coolantTempRise: 10,
  maxCoolantPressureDrop: 80,
  heatRejectionMethod: 'estimated',
  specifiedHeatRejection: 0,
};

export const DEFAULT_ENVIRONMENT: EnvironmentInputs = {
  ambientTemp: 40,
  maxAmbientTemp: 50,
  relativeHumidity: 50,
  altitude: 0,
  atmosphericPressure: 101.325,
  vehicleSpeed: 60,
  solarLoad: 1000,
  dustCondition: 'normal',
  airRestriction: 0,
};

export const DEFAULT_COOLANT: CoolantInputs = {
  coolantType: 'eg_water_50',
  concentration: 50,
  inletTemp: 85,
  outletTemp: 95,
  flowRate: 0,
  maxPressureDrop: 80,
};

export const DEFAULT_RADIATOR: RadiatorInputs = {
  coreWidth: 750,
  coreHeight: 650,
  coreThickness: 52,
  tubeWidth: 1.8,
  tubeHeight: 12,
  tubePitch: 12,
  tubeRows: 2,
  finPitch: 2.5,
  finThickness: 0.1,
  finType: 'louvered',
  finDensity: 10,
};

export const DEFAULT_CAC: CACInputs = {
  enabled: true,
  boostPressure: 200,
  compressorOutletTemp: 180,
  targetIntakeTemp: 50,
  airMassFlow: 0.5,
  effectiveness: 0.85,
  maxPressureDrop: 10,
  coreWidth: 600,
  coreHeight: 400,
  coreThickness: 65,
};

export const DEFAULT_FAN: FanInputs = {
  fanType: 'electric',
  diameter: 700,
  bladeCount: 9,
  pitch: 35,
  efficiency: 0.55,
  rpm: 2500,
  shroudEfficiency: 0.85,
  motorEfficiency: 0.88,
  voltage: 24,
  maxPower: 5,
  quantity: 1,
  controlTemps: [85, 88, 92, 96, 100],
  controlSpeeds: [0, 30, 50, 75, 100],
};

export const DEFAULT_AUXILIARY: AuxiliaryInputs = {
  transmissionCooler: {
    enabled: true,
    transmissionPower: 250,
    transmissionEfficiency: 95,
    oilInletTemp: 120,
    oilOutletTemp: 100,
    oilFlowRate: 15,
    oilCp: 2000,
    maxOilTemp: 130,
  },
  engineOilCooler: {
    enabled: true,
    coolerType: 'water_to_oil',
    oilInletTemp: 130,
    oilOutletTemp: 110,
    oilFlowRate: 10,
    oilCp: 2100,
    maxOilTemp: 140,
  },
  condenser: {
    enabled: true,
    coolingCapacity: 8,
    refrigerantType: 'R134a',
    condensingTemp: 60,
    airflowRequired: 3000,
  },
};

// ── kW to HP and back ───────────────────────────────────────
export const KW_TO_HP = 1.34102;
export const HP_TO_KW = 0.7457;
