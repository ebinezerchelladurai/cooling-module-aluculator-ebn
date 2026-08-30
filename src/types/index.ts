// ═══════════════════════════════════════════════════════════════
// Truck Cooling Module Design Calculator — Type Definitions
// ═══════════════════════════════════════════════════════════════

// ── Stacked Heat Exchanger Results ─────────────────────────
export interface StackedHXResult {
  airTempAfterCondenser: number;
  airTempAfterCAC: number;
  airTempAfterRadiator: number;
  airTempAfterOilCooler: number;
  effectiveRadiatorAirInlet: number;
  effectiveCACairInlet: number;
}
// ── Field Metadata ──────────────────────────────────────────
export interface FieldMeta {
  unit: string;
  min: number;
  max: number;
  defaultValue: number | string;
  description: string;
  tooltip: string;
}

// ── Enums ───────────────────────────────────────────────────
export type VehicleType = 'light' | 'medium' | 'heavy' | 'heavy_duty';
export type DutyCycle = 'highway' | 'urban' | 'offroad' | 'mixed';
export type EngineLocation = 'front' | 'rear';
export type CoolingModuleLocation = 'front' | 'side' | 'rear';
export type EngineType = 'diesel' | 'gasoline' | 'cng' | 'lng' | 'hybrid';
export type Aspiration = 'na' | 'turbo' | 'turbo_cac';
export type HeatRejectionMethod = 'manufacturer' | 'test' | 'estimated';
export type CoolantType = 'water' | 'eg_water_50' | 'eg_water_60' | 'pg_water_50';
export type FanType = 'mechanical' | 'electric' | 'hydraulic';
export type FinType = 'louvered' | 'plain' | 'wavy' | 'offset_strip';
export type OilCoolerType = 'water_to_oil' | 'air_to_oil' | 'plate' | 'stacked_plate';
export type DesignLevel = 'preliminary' | 'detailed' | 'validation';
export type ValidationStatus = 'pass' | 'warning' | 'fail';

// ── Vehicle Inputs ──────────────────────────────────────────
export interface VehicleInputs {
  vehicleType: VehicleType;
  gvw: number;           // kg
  payload: number;       // kg
  length: number;        // mm
  width: number;         // mm
  height: number;        // mm
  maxSpeed: number;      // km/h
  typicalSpeed: number;  // km/h
  gradeability: number;  // %
  maxGrade: number;      // %
  dutyCycle: DutyCycle;
  engineLocation: EngineLocation;
  coolingModuleLocation: CoolingModuleLocation;
}

// ── Engine Inputs ───────────────────────────────────────────
export interface EngineInputs {
  engineType: EngineType;
  maxPower: number;          // kW
  ratedSpeed: number;        // RPM
  maxTorque: number;         // Nm
  maxTorqueSpeed: number;    // RPM
  displacement: number;      // L
  cylinders: number;
  aspiration: Aspiration;
  fuelConsumption: number;   // g/kWh
  efficiency: number;        // %
  maxCoolantTemp: number;    // °C
  normalCoolantTemp: number; // °C
  coolantInletTemp: number;  // °C
  coolantOutletTemp: number; // °C
  coolantTempRise: number;   // °C
  maxCoolantPressureDrop: number; // kPa
  heatRejectionMethod: HeatRejectionMethod;
  specifiedHeatRejection: number; // kW (for manufacturer/test method)
}

// ── Environment Inputs ──────────────────────────────────────
export interface EnvironmentInputs {
  ambientTemp: number;       // °C
  maxAmbientTemp: number;    // °C
  relativeHumidity: number;  // %
  altitude: number;          // m
  atmosphericPressure: number; // kPa
  vehicleSpeed: number;      // km/h
  solarLoad: number;         // W/m²
  dustCondition: 'normal' | 'high';
  airRestriction: number;    // Pa
}

// ── Coolant Inputs ──────────────────────────────────────────
export interface CoolantInputs {
  coolantType: CoolantType;
  concentration: number;   // %
  inletTemp: number;       // °C
  outletTemp: number;      // °C
  flowRate: number;        // L/min (0 = auto-calc)
  maxPressureDrop: number; // kPa
}

// ── Coolant Properties (calculated) ─────────────────────────
export interface CoolantProperties {
  density: number;       // kg/m³
  specificHeat: number;  // J/(kg·K)
  viscosity: number;     // Pa·s
  conductivity: number;  // W/(m·K)
}

// ── Radiator Inputs ─────────────────────────────────────────
export interface RadiatorInputs {
  coreWidth: number;      // mm
  coreHeight: number;     // mm
  coreThickness: number;  // mm
  tubeWidth: number;      // mm
  tubeHeight: number;     // mm
  tubePitch: number;      // mm
  tubeRows: number;
  finPitch: number;       // mm (fin-to-fin distance)
  finThickness: number;   // mm
  finType: FinType;
  finDensity: number;     // fins per inch
}

// ── CAC Inputs ──────────────────────────────────────────────
export interface CACInputs {
  enabled: boolean;
  boostPressure: number;        // kPa
  compressorOutletTemp: number; // °C
  targetIntakeTemp: number;     // °C
  airMassFlow: number;          // kg/s
  effectiveness: number;        // 0–1
  maxPressureDrop: number;      // kPa
  coreWidth: number;            // mm
  coreHeight: number;           // mm
  coreThickness: number;        // mm
}

// ── Fan Inputs ──────────────────────────────────────────────
export interface FanInputs {
  fanType: FanType;
  diameter: number;       // mm
  bladeCount: number;
  pitch: number;          // degrees
  efficiency: number;     // 0–1
  rpm: number;
  shroudEfficiency: number; // 0–1
  motorEfficiency: number;  // 0–1
  voltage: number;          // V
  maxPower: number;         // kW
  quantity: number;
  // Fan control strategy temperatures
  controlTemps: number[];   // °C thresholds
  controlSpeeds: number[];  // % speeds
}

// ── Auxiliary Inputs ────────────────────────────────────────
export interface TransmissionCoolerInputs {
  enabled: boolean;
  transmissionPower: number;  // kW
  transmissionEfficiency: number; // %
  oilInletTemp: number;       // °C
  oilOutletTemp: number;      // °C
  oilFlowRate: number;        // L/min
  oilCp: number;              // J/(kg·K)
  maxOilTemp: number;         // °C
}

export interface EngineOilCoolerInputs {
  enabled: boolean;
  coolerType: OilCoolerType;
  oilInletTemp: number;   // °C
  oilOutletTemp: number;  // °C
  oilFlowRate: number;    // L/min
  oilCp: number;          // J/(kg·K)
  maxOilTemp: number;     // °C
}

export interface CondenserInputs {
  enabled: boolean;
  coolingCapacity: number; // kW
  refrigerantType: string;
  condensingTemp: number;  // °C
  airflowRequired: number; // m³/h
}

export interface AuxiliaryInputs {
  transmissionCooler: TransmissionCoolerInputs;
  engineOilCooler: EngineOilCoolerInputs;
  condenser: CondenserInputs;
}

// ── Design Case ─────────────────────────────────────────────
export interface DesignCase {
  id: string;
  name: string;
  ambientTemp: number;    // °C
  altitude: number;       // m
  vehicleSpeed: number;   // km/h
  engineLoad: number;     // %
  description: string;
}

// ── Radiator Configuration (for optimization) ───────────────
export interface RadiatorConfiguration {
  id: string;
  width: number;        // mm
  height: number;       // mm
  thickness: number;    // mm
  rows: number;
  finPitch: number;     // mm
  heatRejection: number;  // kW
  airPressureDrop: number; // Pa
  coolantPressureDrop: number; // kPa
  mass: number;           // kg
  costIndex: number;      // relative
  packagingScore: number; // 0–100
  fanRequirement: number; // kW
  thermalMargin: number;  // %
  overallScore: number;   // composite score
}

// ── Fan Control Point ───────────────────────────────────────
export interface FanControlPoint {
  coolantTemp: number;   // °C
  fanSpeed: number;      // %
  label: string;
}

// ── Validation Check ────────────────────────────────────────
export interface ValidationCheck {
  id: string;
  name: string;
  category: string;
  status: ValidationStatus;
  value: number | string;
  limit: number | string;
  unit: string;
  message: string;
  recommendation?: string;
}

// ── Calculation Results ─────────────────────────────────────
export interface HeatRejectionResults {
  fuelPower: number;          // kW
  wasteHeat: number;          // kW
  radiatorHeatRejection: number; // kW
  exhaustHeat: number;        // kW
  oilHeat: number;            // kW
  radiationLoss: number;      // kW
  kRad: number;               // heat rejection factor
}

export interface CoolantFlowResults {
  massFlow: number;       // kg/s
  volumetricFlow: number; // L/min
  velocity: number;       // m/s
}

export interface AirSideResults {
  airMassFlow: number;       // kg/s
  airVolumetricFlow: number; // m³/h
  airDensity: number;        // kg/m³
  frontalArea: number;       // m²
  airVelocity: number;       // m/s
  ramAirFlow: number;        // m³/h
}

export interface RadiatorSizingResults {
  lmtd: number;               // °C
  requiredArea: number;        // m²
  requiredFrontalArea: number; // m²
  coreVolume: number;          // m³
  estimatedTubes: number;
  estimatedFinArea: number;    // m²
  overallU: number;            // W/(m²·K)
  calculatedHeatRejection: number; // kW
}

export interface FanResults {
  requiredAirflow: number;     // m³/h
  fanDiameter: number;         // mm
  fanRPM: number;
  fanPressure: number;         // Pa
  shaftPower: number;          // kW
  motorPower: number;          // kW
  recommendedQuantity: number;
  controlStrategy: FanControlPoint[];
}

export interface CACResults {
  heatRejection: number;     // kW
  outletTemp: number;        // °C
  effectiveness: number;     // 0–1
  coreSize: string;          // WxHxT mm
  frontalArea: number;       // m²
  airflow: number;           // m³/h
  pressureDrop: number;      // kPa
}

export interface PressureDropResults {
  radiatorCoolant: number;   // kPa
  radiatorAir: number;       // Pa
  cacAir: number;            // Pa
  condenserAir: number;      // Pa
  oilCooler: number;         // kPa
  totalModuleAir: number;    // Pa
}

export interface ThermalMarginResult {
  requiredCapacity: number;  // kW
  availableCapacity: number; // kW
  margin: number;            // %
  status: ValidationStatus;
  message: string;
}

export interface TransmissionCoolerResults {
  heatRejection: number;    // kW
  oilFlow: number;          // L/min
  outletTemp: number;       // °C
  pressureDrop: number;     // kPa
}

export interface EngineOilCoolerResults {
  heatRejection: number;    // kW
  oilFlow: number;          // L/min
  outletTemp: number;       // °C
  pressureDrop: number;     // kPa
}

// ── Complete Results ────────────────────────────────────────
export interface CoolingModuleResults {
  heatRejection: HeatRejectionResults;
  coolantFlow: CoolantFlowResults;
  airSide: AirSideResults;
  radiatorSizing: RadiatorSizingResults;
  fan: FanResults;
  cac: CACResults;
  pressureDrop: PressureDropResults;
  thermalMargin: ThermalMarginResult;
  transmissionCooler: TransmissionCoolerResults;
  engineOilCooler: EngineOilCoolerResults;
  stackedHX: StackedHXResult;
  totalHeatRejection: number;  // kW
  designStatus: ValidationStatus;
  validationChecks: ValidationCheck[];
  worstCase: DesignCase | null;
  configurations: RadiatorConfiguration[];
  designLevel: DesignLevel;
  timestamp: string;
}

// ── Saved Vehicle Model ─────────────────────────────────────
export interface SavedVehicleModel {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  vehicle: VehicleInputs;
  engine: EngineInputs;
  environment: EnvironmentInputs;
  coolant: CoolantInputs;
  radiator: RadiatorInputs;
  cac: CACInputs;
  fan: FanInputs;
  auxiliary: AuxiliaryInputs;
  designCases: DesignCase[];
}

// ── Calculator State ────────────────────────────────────────
export interface CalculatorState {
  vehicle: VehicleInputs;
  engine: EngineInputs;
  environment: EnvironmentInputs;
  coolant: CoolantInputs;
  radiator: RadiatorInputs;
  cac: CACInputs;
  fan: FanInputs;
  auxiliary: AuxiliaryInputs;
  designCases: DesignCase[];
  results: CoolingModuleResults | null;
  activeTab: number;
  savedModels: SavedVehicleModel[];
  designLevel: DesignLevel;
  isCalculating: boolean;
}

// ── Tab Definition ──────────────────────────────────────────
export interface TabDefinition {
  id: number;
  label: string;
  icon: string;
  shortLabel: string;
}
