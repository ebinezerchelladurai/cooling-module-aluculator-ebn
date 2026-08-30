// ═══════════════════════════════════════════════════════════════
// Tab ② — Engine Inputs
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, SectionHeader, GlassCard, ResultCard } from '../common/InputField';
import { engineFields } from '../../constants/fieldMeta';
import { KW_TO_HP, WASTE_HEAT_SPLIT } from '../../constants/defaults';
import { calcFuelPower, calcWasteHeat } from '../../calculations/heatRejection';
import { Zap } from 'lucide-react';

export function EngineTab() {
  const { state, dispatch } = useCalculator();
  const e = state.engine;

  const setEngine = (field: string, value: number | string) => {
    dispatch({ type: 'SET_ENGINE', payload: { [field]: value } });
  };

  // Live preview calculations
  const fuelPower = calcFuelPower(e.maxPower, e.efficiency);
  const wasteHeat = calcWasteHeat(fuelPower, e.maxPower);
  const split = WASTE_HEAT_SPLIT[e.engineType] ?? WASTE_HEAT_SPLIT.diesel;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
          <Zap className="text-orange-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Engine Specification</h2>
          <p className="text-xs text-slate-500">Define engine parameters and heat rejection method</p>
        </div>
      </div>

      <GlassCard>
        <SectionHeader title="Engine Configuration" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Engine Type" value={e.engineType} onChange={(val) => setEngine('engineType', val)} type="select" options={[
            { value: 'diesel', label: 'Diesel' },
            { value: 'gasoline', label: 'Gasoline' },
            { value: 'cng', label: 'CNG' },
            { value: 'lng', label: 'LNG' },
            { value: 'hybrid', label: 'Hybrid' },
          ]} />
          <InputField label="Aspiration" value={e.aspiration} onChange={(val) => setEngine('aspiration', val)} type="select" options={[
            { value: 'na', label: 'Naturally Aspirated' },
            { value: 'turbo', label: 'Turbocharged' },
            { value: 'turbo_cac', label: 'Turbo + Charge Air Cooler' },
          ]} />
          <InputField label="Cylinders" value={e.cylinders} onChange={(val) => setEngine('cylinders', val)} {...engineFields.cylinders} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Power & Performance" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Maximum Power" value={e.maxPower} onChange={(val) => setEngine('maxPower', val)} {...engineFields.maxPower} />
          <div className="flex items-end pb-2">
            <span className="text-sm text-slate-400 tabular-nums">= {(e.maxPower * KW_TO_HP).toFixed(0)} HP</span>
          </div>
          <InputField label="Rated Speed" value={e.ratedSpeed} onChange={(val) => setEngine('ratedSpeed', val)} {...engineFields.ratedSpeed} />
          <InputField label="Maximum Torque" value={e.maxTorque} onChange={(val) => setEngine('maxTorque', val)} {...engineFields.maxTorque} />
          <InputField label="Max Torque Speed" value={e.maxTorqueSpeed} onChange={(val) => setEngine('maxTorqueSpeed', val)} {...engineFields.maxTorqueSpeed} />
          <InputField label="Displacement" value={e.displacement} onChange={(val) => setEngine('displacement', val)} step={0.1} {...engineFields.displacement} />
          <InputField label="Fuel Consumption (BSFC)" value={e.fuelConsumption} onChange={(val) => setEngine('fuelConsumption', val)} {...engineFields.fuelConsumption} />
          <InputField label="Thermal Efficiency" value={e.efficiency} onChange={(val) => setEngine('efficiency', val)} {...engineFields.efficiency} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Coolant Temperature Limits" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Max Coolant Temp" value={e.maxCoolantTemp} onChange={(val) => setEngine('maxCoolantTemp', val)} {...engineFields.maxCoolantTemp} />
          <InputField label="Normal Coolant Temp" value={e.normalCoolantTemp} onChange={(val) => setEngine('normalCoolantTemp', val)} {...engineFields.normalCoolantTemp} />
          <InputField label="Coolant Inlet Temp" value={e.coolantInletTemp} onChange={(val) => setEngine('coolantInletTemp', val)} {...engineFields.coolantInletTemp} />
          <InputField label="Coolant Outlet Temp" value={e.coolantOutletTemp} onChange={(val) => setEngine('coolantOutletTemp', val)} {...engineFields.coolantOutletTemp} />
          <InputField label="Coolant ΔT" value={e.coolantTempRise} onChange={(val) => setEngine('coolantTempRise', val)} {...engineFields.coolantTempRise} />
          <InputField label="Max Coolant ΔP" value={e.maxCoolantPressureDrop} onChange={(val) => setEngine('maxCoolantPressureDrop', val)} {...engineFields.maxCoolantPressureDrop} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Heat Rejection Method" subtitle="Select data source for radiator heat rejection" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <InputField label="Method" value={e.heatRejectionMethod} onChange={(val) => setEngine('heatRejectionMethod', val)} type="select" options={[
            { value: 'manufacturer', label: '○ Manufacturer Data (Preferred)' },
            { value: 'test', label: '○ Test Data' },
            { value: 'estimated', label: '○ Estimated (K_rad method)' },
          ]} />
          {e.heatRejectionMethod !== 'estimated' && (
            <InputField label="Specified Heat Rejection" value={e.specifiedHeatRejection} onChange={(val) => setEngine('specifiedHeatRejection', val)} {...engineFields.specifiedHeatRejection} />
          )}
        </div>
      </GlassCard>

      {/* Live Energy Balance Preview */}
      <GlassCard>
        <SectionHeader title="Energy Balance Preview" subtitle="Real-time calculation from inputs above" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <ResultCard label="Fuel Energy" value={fuelPower} unit="kW" />
          <ResultCard label="Brake Power" value={e.maxPower} unit="kW" highlight />
          <ResultCard label="Total Waste Heat" value={wasteHeat} unit="kW" />
          <ResultCard label="To Coolant" value={wasteHeat * split.coolant} unit="kW" highlight />
          <ResultCard label="To Exhaust" value={wasteHeat * split.exhaust} unit="kW" />
        </div>
        {/* Waste Heat Distribution Bar */}
        <div className="mt-4">
          <div className="text-xs text-slate-500 mb-1">Waste Heat Distribution</div>
          <div className="flex h-6 rounded-lg overflow-hidden">
            <div className="bg-cyan-500" style={{ width: `${split.coolant * 100}%` }} title={`Coolant: ${(split.coolant * 100).toFixed(0)}%`} />
            <div className="bg-orange-500" style={{ width: `${split.exhaust * 100}%` }} title={`Exhaust: ${(split.exhaust * 100).toFixed(0)}%`} />
            <div className="bg-amber-500" style={{ width: `${split.cac * 100}%` }} title={`CAC: ${(split.cac * 100).toFixed(0)}%`} />
            <div className="bg-purple-500" style={{ width: `${split.oil * 100}%` }} title={`Oil: ${(split.oil * 100).toFixed(0)}%`} />
            <div className="bg-slate-500" style={{ width: `${split.radiation * 100}%` }} title={`Radiation: ${(split.radiation * 100).toFixed(0)}%`} />
          </div>
          <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-cyan-500" /> Coolant {(split.coolant * 100).toFixed(0)}%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-orange-500" /> Exhaust {(split.exhaust * 100).toFixed(0)}%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500" /> CAC {(split.cac * 100).toFixed(0)}%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-purple-500" /> Oil {(split.oil * 100).toFixed(0)}%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-slate-500" /> Radiation {(split.radiation * 100).toFixed(0)}%</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
