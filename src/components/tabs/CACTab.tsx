// ═══════════════════════════════════════════════════════════════
// Tab ⑥ — Charge Air Cooler (CAC)
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, SectionHeader, GlassCard, ResultCard } from '../common/InputField';
import { cacFields } from '../../constants/fieldMeta';
import { calcCACOutletTemp, calcCACHeatRejection } from '../../calculations/cacCalc';
import { Wind } from 'lucide-react';

export function CACTab() {
  const { state, dispatch } = useCalculator();
  const cac = state.cac;

  const setCAC = (field: string, value: number | string | boolean) => {
    dispatch({ type: 'SET_CAC', payload: { [field]: value } });
  };

  // Live preview
  const outletTemp = calcCACOutletTemp(cac.compressorOutletTemp, state.environment.ambientTemp, cac.effectiveness);
  const heatRejection = calcCACHeatRejection(cac.airMassFlow, cac.compressorOutletTemp, outletTemp);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20">
          <Wind className="text-violet-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Charge Air Cooler</h2>
          <p className="text-xs text-slate-500">Intercooler sizing for turbocharged engines</p>
        </div>
      </div>

      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={cac.enabled} onChange={(e) => setCAC('enabled', e.target.checked)} className="sr-only peer" />
            <div className="w-9 h-5 bg-slate-700 peer-focus:ring-2 peer-focus:ring-cyan-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-cyan-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:rounded-full after:h-4 after:w-4 after:transition-all" />
          </label>
          <span className="text-sm text-slate-300">Enable Charge Air Cooler</span>
        </div>

        {cac.enabled && (
          <>
            <SectionHeader title="CAC Operating Conditions" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputField label="Boost Pressure" value={cac.boostPressure} onChange={(val) => setCAC('boostPressure', val)} {...cacFields.boostPressure} />
              <InputField label="Compressor Outlet Temp" value={cac.compressorOutletTemp} onChange={(val) => setCAC('compressorOutletTemp', val)} {...cacFields.compressorOutletTemp} />
              <InputField label="Target Intake Temp" value={cac.targetIntakeTemp} onChange={(val) => setCAC('targetIntakeTemp', val)} {...cacFields.targetIntakeTemp} />
              <InputField label="Charge Air Flow" value={cac.airMassFlow} onChange={(val) => setCAC('airMassFlow', val)} step={0.01} {...cacFields.airMassFlow} />
              <InputField label="Effectiveness" value={cac.effectiveness} onChange={(val) => setCAC('effectiveness', val)} step={0.01} {...cacFields.effectiveness} />
              <InputField label="Max Pressure Drop" value={cac.maxPressureDrop} onChange={(val) => setCAC('maxPressureDrop', val)} {...cacFields.maxPressureDrop} />
            </div>
          </>
        )}
      </GlassCard>

      {cac.enabled && (
        <>
          <GlassCard>
            <SectionHeader title="CAC Core Dimensions" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputField label="Core Width" value={cac.coreWidth} onChange={(val) => setCAC('coreWidth', val)} {...cacFields.coreWidth} />
              <InputField label="Core Height" value={cac.coreHeight} onChange={(val) => setCAC('coreHeight', val)} {...cacFields.coreHeight} />
              <InputField label="Core Thickness" value={cac.coreThickness} onChange={(val) => setCAC('coreThickness', val)} {...cacFields.coreThickness} />
            </div>
          </GlassCard>

          <GlassCard>
            <SectionHeader title="CAC Performance Preview" subtitle="ε = (T_in − T_out) / (T_in − T_ambient)" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <ResultCard label="Outlet Temperature" value={outletTemp} unit="°C" highlight />
              <ResultCard label="Heat Rejection" value={heatRejection} unit="kW" highlight />
              <ResultCard label="Effectiveness" value={(cac.effectiveness * 100).toFixed(0)} unit="%" />
              <ResultCard label="Temp Reduction" value={cac.compressorOutletTemp - outletTemp} unit="°C" />
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}
