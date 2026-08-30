// ═══════════════════════════════════════════════════════════════
// Field Metadata — units, ranges, defaults, tooltips
// ═══════════════════════════════════════════════════════════════

import type { FieldMeta } from '../types';

type FieldMetaMap = Record<string, FieldMeta>;

export const vehicleFields: FieldMetaMap = {
  gvw: { unit: 'kg', min: 1000, max: 200000, defaultValue: 40000, description: 'Gross Vehicle Weight', tooltip: 'Total maximum weight including vehicle, payload, fuel, and occupants.' },
  payload: { unit: 'kg', min: 0, max: 150000, defaultValue: 25000, description: 'Maximum Payload', tooltip: 'Maximum cargo/load weight the vehicle is designed to carry.' },
  length: { unit: 'mm', min: 3000, max: 30000, defaultValue: 12000, description: 'Vehicle Length', tooltip: 'Overall vehicle length (bumper to bumper).' },
  width: { unit: 'mm', min: 1500, max: 3500, defaultValue: 2500, description: 'Vehicle Width', tooltip: 'Overall vehicle width (excluding mirrors).' },
  height: { unit: 'mm', min: 1500, max: 5000, defaultValue: 4000, description: 'Vehicle Height', tooltip: 'Overall vehicle height from ground.' },
  maxSpeed: { unit: 'km/h', min: 30, max: 250, defaultValue: 120, description: 'Maximum Vehicle Speed', tooltip: 'Top speed of the vehicle under normal operating conditions.' },
  typicalSpeed: { unit: 'km/h', min: 5, max: 200, defaultValue: 80, description: 'Typical Operating Speed', tooltip: 'Most common cruising speed for duty-cycle analysis.' },
  gradeability: { unit: '%', min: 0, max: 100, defaultValue: 30, description: 'Gradeability', tooltip: 'Maximum grade the vehicle can start and sustain from standstill at GVW.' },
  maxGrade: { unit: '%', min: 0, max: 50, defaultValue: 12, description: 'Maximum Operating Grade', tooltip: 'Steepest grade the vehicle encounters during normal duty cycle.' },
};

export const engineFields: FieldMetaMap = {
  maxPower: { unit: 'kW', min: 50, max: 2000, defaultValue: 320, description: 'Maximum Engine Power', tooltip: 'Peak brake power output at rated speed.' },
  ratedSpeed: { unit: 'RPM', min: 1000, max: 5000, defaultValue: 1800, description: 'Rated Engine Speed', tooltip: 'Engine speed at maximum power output.' },
  maxTorque: { unit: 'Nm', min: 100, max: 10000, defaultValue: 2100, description: 'Maximum Torque', tooltip: 'Peak engine torque.' },
  maxTorqueSpeed: { unit: 'RPM', min: 600, max: 3000, defaultValue: 1100, description: 'Max Torque Speed', tooltip: 'Engine speed at maximum torque.' },
  displacement: { unit: 'L', min: 1, max: 30, defaultValue: 12.8, description: 'Engine Displacement', tooltip: 'Total swept volume of all cylinders.' },
  cylinders: { unit: '—', min: 2, max: 16, defaultValue: 6, description: 'Number of Cylinders', tooltip: 'Total number of engine cylinders.' },
  fuelConsumption: { unit: 'g/kWh', min: 150, max: 400, defaultValue: 195, description: 'Specific Fuel Consumption', tooltip: 'Brake-specific fuel consumption at rated power.' },
  efficiency: { unit: '%', min: 20, max: 55, defaultValue: 42, description: 'Engine Thermal Efficiency', tooltip: 'Brake thermal efficiency (useful work / fuel energy).' },
  maxCoolantTemp: { unit: '°C', min: 90, max: 120, defaultValue: 105, description: 'Max Coolant Temperature', tooltip: 'Maximum allowable coolant temperature before engine protection triggers.' },
  normalCoolantTemp: { unit: '°C', min: 75, max: 100, defaultValue: 90, description: 'Normal Coolant Temp', tooltip: 'Target coolant temperature during normal operation.' },
  coolantInletTemp: { unit: '°C', min: 60, max: 100, defaultValue: 85, description: 'Coolant Inlet Temp', tooltip: 'Coolant temperature entering the engine (radiator outlet).' },
  coolantOutletTemp: { unit: '°C', min: 80, max: 115, defaultValue: 95, description: 'Coolant Outlet Temp', tooltip: 'Coolant temperature leaving the engine (radiator inlet).' },
  coolantTempRise: { unit: '°C', min: 3, max: 25, defaultValue: 10, description: 'Coolant ΔT', tooltip: 'Temperature rise across the engine (outlet − inlet).' },
  maxCoolantPressureDrop: { unit: 'kPa', min: 10, max: 200, defaultValue: 80, description: 'Max Coolant ΔP', tooltip: 'Maximum allowable pressure drop through the cooling system.' },
  specifiedHeatRejection: { unit: 'kW', min: 0, max: 1000, defaultValue: 0, description: 'Specified Heat Rejection', tooltip: 'Manufacturer or test-measured heat rejection to coolant. Set to 0 to use estimated method.' },
};

export const environmentFields: FieldMetaMap = {
  ambientTemp: { unit: '°C', min: -40, max: 60, defaultValue: 40, description: 'Ambient Temperature', tooltip: 'Design ambient air temperature for cooling system sizing.' },
  maxAmbientTemp: { unit: '°C', min: -30, max: 65, defaultValue: 50, description: 'Maximum Ambient Temp', tooltip: 'Maximum ambient temperature expected during the vehicle design duty cycle.' },
  relativeHumidity: { unit: '%', min: 0, max: 100, defaultValue: 50, description: 'Relative Humidity', tooltip: 'Ambient relative humidity.' },
  altitude: { unit: 'm', min: 0, max: 5000, defaultValue: 0, description: 'Altitude', tooltip: 'Operating altitude above sea level. Higher altitude reduces air density and cooling performance.' },
  atmosphericPressure: { unit: 'kPa', min: 50, max: 110, defaultValue: 101.325, description: 'Atmospheric Pressure', tooltip: 'Ambient atmospheric pressure. Auto-calculated from altitude if not specified.' },
  vehicleSpeed: { unit: 'km/h', min: 0, max: 200, defaultValue: 60, description: 'Vehicle Speed', tooltip: 'Vehicle speed for ram-air calculation.' },
  solarLoad: { unit: 'W/m²', min: 0, max: 1400, defaultValue: 1000, description: 'Solar Load', tooltip: 'Solar irradiance for cabin A/C load estimation.' },
  airRestriction: { unit: 'Pa', min: 0, max: 1000, defaultValue: 0, description: 'Air Restriction', tooltip: 'Additional air-side restriction from grille, debris screen, or accessories.' },
};

export const coolantFields: FieldMetaMap = {
  concentration: { unit: '%', min: 0, max: 100, defaultValue: 50, description: 'Glycol Concentration', tooltip: 'Percentage of ethylene glycol or propylene glycol by volume.' },
  inletTemp: { unit: '°C', min: 60, max: 110, defaultValue: 85, description: 'Radiator Inlet Temp', tooltip: 'Coolant temperature at radiator inlet (= engine outlet).' },
  outletTemp: { unit: '°C', min: 50, max: 100, defaultValue: 95, description: 'Radiator Outlet Temp', tooltip: 'Coolant temperature at radiator outlet (= engine inlet).' },
  flowRate: { unit: 'L/min', min: 0, max: 500, defaultValue: 0, description: 'Coolant Flow Rate', tooltip: 'Coolant volumetric flow rate. Set to 0 for auto-calculation.' },
  maxPressureDrop: { unit: 'kPa', min: 10, max: 200, defaultValue: 80, description: 'Max Pressure Drop', tooltip: 'Maximum allowable coolant-side pressure drop through the radiator.' },
};

export const radiatorFields: FieldMetaMap = {
  coreWidth: { unit: 'mm', min: 300, max: 1500, defaultValue: 750, description: 'Core Width', tooltip: 'Width of the radiator core (air-face dimension).' },
  coreHeight: { unit: 'mm', min: 200, max: 1200, defaultValue: 650, description: 'Core Height', tooltip: 'Height of the radiator core.' },
  coreThickness: { unit: 'mm', min: 20, max: 150, defaultValue: 52, description: 'Core Thickness', tooltip: 'Depth of the radiator core in the airflow direction.' },
  tubeWidth: { unit: 'mm', min: 0.5, max: 5, defaultValue: 1.8, description: 'Tube Width', tooltip: 'Width of individual radiator tubes.' },
  tubeHeight: { unit: 'mm', min: 5, max: 25, defaultValue: 12, description: 'Tube Height', tooltip: 'Height (length in airflow direction) of individual tubes.' },
  tubePitch: { unit: 'mm', min: 5, max: 30, defaultValue: 12, description: 'Tube Pitch', tooltip: 'Center-to-center distance between adjacent tubes.' },
  tubeRows: { unit: '—', min: 1, max: 6, defaultValue: 2, description: 'Tube Rows', tooltip: 'Number of tube rows in the airflow direction.' },
  finPitch: { unit: 'mm', min: 1, max: 5, defaultValue: 2.5, description: 'Fin Pitch', tooltip: 'Center-to-center distance between adjacent fins.' },
  finThickness: { unit: 'mm', min: 0.05, max: 0.3, defaultValue: 0.1, description: 'Fin Thickness', tooltip: 'Thickness of individual fins.' },
  finDensity: { unit: 'FPI', min: 5, max: 25, defaultValue: 10, description: 'Fin Density', tooltip: 'Number of fins per inch.' },
};

export const cacFields: FieldMetaMap = {
  boostPressure: { unit: 'kPa', min: 50, max: 400, defaultValue: 200, description: 'Boost Pressure', tooltip: 'Turbocharger compressor outlet gauge pressure.' },
  compressorOutletTemp: { unit: '°C', min: 100, max: 280, defaultValue: 180, description: 'Compressor Outlet Temp', tooltip: 'Temperature of charge air at turbo compressor outlet.' },
  targetIntakeTemp: { unit: '°C', min: 30, max: 80, defaultValue: 50, description: 'Target Intake Temp', tooltip: 'Desired intake manifold temperature after CAC.' },
  airMassFlow: { unit: 'kg/s', min: 0.05, max: 3, defaultValue: 0.5, description: 'Charge Air Flow', tooltip: 'Mass flow rate of charge air through the CAC.' },
  effectiveness: { unit: '—', min: 0.5, max: 0.98, defaultValue: 0.85, description: 'CAC Effectiveness', tooltip: 'Thermal effectiveness of the charge air cooler (0.80–0.90 typical).' },
  maxPressureDrop: { unit: 'kPa', min: 1, max: 30, defaultValue: 10, description: 'Max Pressure Drop', tooltip: 'Maximum allowable charge-air-side pressure drop through the CAC.' },
  coreWidth: { unit: 'mm', min: 200, max: 1000, defaultValue: 600, description: 'CAC Core Width', tooltip: 'Width of the CAC core.' },
  coreHeight: { unit: 'mm', min: 100, max: 800, defaultValue: 400, description: 'CAC Core Height', tooltip: 'Height of the CAC core.' },
  coreThickness: { unit: 'mm', min: 20, max: 150, defaultValue: 65, description: 'CAC Core Thickness', tooltip: 'Depth of the CAC core.' },
};

export const fanFields: FieldMetaMap = {
  diameter: { unit: 'mm', min: 200, max: 1200, defaultValue: 700, description: 'Fan Diameter', tooltip: 'Outer diameter of the cooling fan.' },
  bladeCount: { unit: '—', min: 3, max: 15, defaultValue: 9, description: 'Blade Count', tooltip: 'Number of fan blades.' },
  pitch: { unit: '°', min: 10, max: 60, defaultValue: 35, description: 'Blade Pitch', tooltip: 'Blade pitch angle.' },
  efficiency: { unit: '—', min: 0.3, max: 0.8, defaultValue: 0.55, description: 'Fan Efficiency', tooltip: 'Fan aerodynamic efficiency (0.40–0.65 typical for axial fans).' },
  rpm: { unit: 'RPM', min: 500, max: 6000, defaultValue: 2500, description: 'Fan Speed', tooltip: 'Fan rotational speed.' },
  shroudEfficiency: { unit: '—', min: 0.6, max: 1, defaultValue: 0.85, description: 'Shroud Efficiency', tooltip: 'Fan shroud sealing efficiency (fraction of fan area that is effective).' },
  motorEfficiency: { unit: '—', min: 0.7, max: 0.98, defaultValue: 0.88, description: 'Motor Efficiency', tooltip: 'Electric motor efficiency (for electric fans).' },
  voltage: { unit: 'V', min: 12, max: 800, defaultValue: 24, description: 'System Voltage', tooltip: 'Electrical system voltage for fan motor.' },
  maxPower: { unit: 'kW', min: 0.5, max: 50, defaultValue: 5, description: 'Max Fan Power', tooltip: 'Maximum available power for the fan drive.' },
  quantity: { unit: '—', min: 1, max: 4, defaultValue: 1, description: 'Fan Quantity', tooltip: 'Number of cooling fans in the module.' },
};

export const transmissionCoolerFields: FieldMetaMap = {
  transmissionPower: { unit: 'kW', min: 50, max: 1000, defaultValue: 250, description: 'Transmission Power', tooltip: 'Power transmitted through the transmission.' },
  transmissionEfficiency: { unit: '%', min: 85, max: 99, defaultValue: 95, description: 'Transmission Efficiency', tooltip: 'Mechanical efficiency of the transmission.' },
  oilInletTemp: { unit: '°C', min: 80, max: 160, defaultValue: 120, description: 'Oil Inlet Temp', tooltip: 'Transmission oil temperature entering the cooler.' },
  oilOutletTemp: { unit: '°C', min: 60, max: 140, defaultValue: 100, description: 'Oil Outlet Temp', tooltip: 'Transmission oil temperature leaving the cooler.' },
  oilFlowRate: { unit: 'L/min', min: 1, max: 60, defaultValue: 15, description: 'Oil Flow Rate', tooltip: 'Volumetric flow rate of transmission oil.' },
  oilCp: { unit: 'J/(kg·K)', min: 1600, max: 2400, defaultValue: 2000, description: 'Oil Specific Heat', tooltip: 'Specific heat capacity of the transmission oil.' },
  maxOilTemp: { unit: '°C', min: 100, max: 160, defaultValue: 130, description: 'Max Oil Temp', tooltip: 'Maximum allowable transmission oil temperature.' },
};

export const engineOilCoolerFields: FieldMetaMap = {
  oilInletTemp: { unit: '°C', min: 90, max: 170, defaultValue: 130, description: 'Oil Inlet Temp', tooltip: 'Engine oil temperature entering the cooler.' },
  oilOutletTemp: { unit: '°C', min: 70, max: 150, defaultValue: 110, description: 'Oil Outlet Temp', tooltip: 'Engine oil temperature leaving the cooler.' },
  oilFlowRate: { unit: 'L/min', min: 1, max: 40, defaultValue: 10, description: 'Oil Flow Rate', tooltip: 'Volumetric flow rate of engine oil.' },
  oilCp: { unit: 'J/(kg·K)', min: 1800, max: 2400, defaultValue: 2100, description: 'Oil Specific Heat', tooltip: 'Specific heat capacity of the engine oil.' },
  maxOilTemp: { unit: '°C', min: 110, max: 170, defaultValue: 140, description: 'Max Oil Temp', tooltip: 'Maximum allowable engine oil temperature.' },
};

export const condenserFields: FieldMetaMap = {
  coolingCapacity: { unit: 'kW', min: 1, max: 30, defaultValue: 8, description: 'Cooling Capacity', tooltip: 'Required A/C condenser heat rejection.' },
  condensingTemp: { unit: '°C', min: 40, max: 80, defaultValue: 60, description: 'Condensing Temp', tooltip: 'Refrigerant condensing temperature.' },
  airflowRequired: { unit: 'm³/h', min: 500, max: 10000, defaultValue: 3000, description: 'Airflow Required', tooltip: 'Airflow required through the condenser.' },
};
