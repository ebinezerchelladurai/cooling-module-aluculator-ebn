// ═══════════════════════════════════════════════════════════════
// Tab ③ — Environment Inputs
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, SectionHeader, GlassCard, ResultCard } from '../common/InputField';
import { environmentFields } from '../../constants/fieldMeta';
import { calcAirDensity, calcPressureFromAltitude } from '../../calculations/airSide';
import { Mountain } from 'lucide-react';

export function EnvironmentTab() {
  const { state, dispatch } = useCalculator();
  const env = state.environment;

  const setEnv = (field: string, value: number | string) => {
    dispatch({ type: 'SET_ENVIRONMENT', payload: { [field]: value } });
  };

  // Live calculations
  const effectivePressure = env.altitude > 0 ? calcPressureFromAltitude(env.altitude) : env.atmosphericPressure;
  const airDensity = calcAirDensity(effectivePressure, env.ambientTemp);
  const densityRatio = airDensity / 1.225;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <Mountain className="text-emerald-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Environmental Conditions</h2>
          <p className="text-xs text-slate-500">Operating environment for cooling system design</p>
        </div>
      </div>

      <GlassCard>
        <SectionHeader title="Temperature & Humidity" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Design Ambient Temp" value={env.ambientTemp} onChange={(val) => setEnv('ambientTemp', val)} {...environmentFields.ambientTemp} />
          <InputField label="Maximum Ambient Temp" value={env.maxAmbientTemp} onChange={(val) => setEnv('maxAmbientTemp', val)} {...environmentFields.maxAmbientTemp} />
          <InputField label="Relative Humidity" value={env.relativeHumidity} onChange={(val) => setEnv('relativeHumidity', val)} {...environmentFields.relativeHumidity} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Altitude & Pressure" subtitle="Higher altitude reduces air density and cooling performance" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Altitude" value={env.altitude} onChange={(val) => setEnv('altitude', val)} {...environmentFields.altitude} />
          <InputField label="Atmospheric Pressure" value={parseFloat(effectivePressure.toFixed(2))} onChange={(val) => setEnv('atmosphericPressure', val)} {...environmentFields.atmosphericPressure} tooltip="Auto-calculated from altitude. Override for custom pressure." />
          <InputField label="Vehicle Speed" value={env.vehicleSpeed} onChange={(val) => setEnv('vehicleSpeed', val)} {...environmentFields.vehicleSpeed} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Additional Conditions" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Solar Load" value={env.solarLoad} onChange={(val) => setEnv('solarLoad', val)} {...environmentFields.solarLoad} />
          <InputField label="Dust Condition" value={env.dustCondition} onChange={(val) => setEnv('dustCondition', val)} type="select" options={[
            { value: 'normal', label: 'Normal' },
            { value: 'high', label: 'High (Desert / Construction)' },
          ]} />
          <InputField label="Air Restriction" value={env.airRestriction} onChange={(val) => setEnv('airRestriction', val)} {...environmentFields.airRestriction} />
        </div>
      </GlassCard>

      {/* Live Air Density Preview */}
      <GlassCard>
        <SectionHeader title="Altitude Correction Preview" subtitle="ρ = P / (R × T)" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ResultCard label="Effective Pressure" value={effectivePressure} unit="kPa" />
          <ResultCard label="Air Density" value={airDensity} unit="kg/m³" highlight />
          <ResultCard label="Density Ratio" value={(densityRatio * 100).toFixed(1)} unit="% of SL" />
          <ResultCard label="Cooling Penalty" value={((1 - densityRatio) * 100).toFixed(1)} unit="%" highlight={densityRatio < 0.9} />
        </div>
        {densityRatio < 0.85 && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
            ⚠ Significant air density reduction at this altitude. Fan sizing must account for reduced airflow capacity.
          </div>
        )}
      </GlassCard>
    </div>
  );
}
