// ═══════════════════════════════════════════════════════════════
// Tab ④ — Coolant Inputs
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, SectionHeader, GlassCard, ResultCard } from '../common/InputField';
import { coolantFields } from '../../constants/fieldMeta';
import { getCoolantProperties } from '../../calculations/coolantFlow';
import { Droplets } from 'lucide-react';

export function CoolantTab() {
  const { state, dispatch } = useCalculator();
  const c = state.coolant;

  const setCoolant = (field: string, value: number | string) => {
    dispatch({ type: 'SET_COOLANT', payload: { [field]: value } });
  };

  const props = getCoolantProperties(c.coolantType);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <Droplets className="text-blue-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Coolant Properties</h2>
          <p className="text-xs text-slate-500">Coolant type, concentration, and flow parameters</p>
        </div>
      </div>

      <GlassCard>
        <SectionHeader title="Coolant Selection" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Coolant Type" value={c.coolantType} onChange={(val) => setCoolant('coolantType', val)} type="select" options={[
            { value: 'water', label: 'Water (Pure)' },
            { value: 'eg_water_50', label: 'Ethylene Glycol / Water 50:50' },
            { value: 'eg_water_60', label: 'Ethylene Glycol / Water 60:40' },
            { value: 'pg_water_50', label: 'Propylene Glycol / Water 50:50' },
          ]} />
          <InputField label="Concentration" value={c.concentration} onChange={(val) => setCoolant('concentration', val)} {...coolantFields.concentration} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Temperature & Flow" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Radiator Inlet Temp" value={c.inletTemp} onChange={(val) => setCoolant('inletTemp', val)} {...coolantFields.inletTemp} />
          <InputField label="Radiator Outlet Temp" value={c.outletTemp} onChange={(val) => setCoolant('outletTemp', val)} {...coolantFields.outletTemp} />
          <InputField label="Flow Rate (0 = auto)" value={c.flowRate} onChange={(val) => setCoolant('flowRate', val)} {...coolantFields.flowRate} />
          <InputField label="Max Pressure Drop" value={c.maxPressureDrop} onChange={(val) => setCoolant('maxPressureDrop', val)} {...coolantFields.maxPressureDrop} />
        </div>
      </GlassCard>

      {/* Coolant Properties Table */}
      <GlassCard>
        <SectionHeader title="Coolant Properties" subtitle="At operating temperature (~90°C)" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ResultCard label="Density (ρ)" value={props.density} unit="kg/m³" highlight />
          <ResultCard label="Specific Heat (Cp)" value={props.specificHeat} unit="J/(kg·K)" highlight />
          <ResultCard label="Viscosity (μ)" value={(props.viscosity * 1000).toFixed(3)} unit="mPa·s" />
          <ResultCard label="Conductivity (k)" value={props.conductivity} unit="W/(m·K)" />
        </div>
      </GlassCard>
    </div>
  );
}
