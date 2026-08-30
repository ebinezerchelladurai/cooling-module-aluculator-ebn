// ═══════════════════════════════════════════════════════════════
// Tab ⑤ — Radiator Inputs
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, SectionHeader, GlassCard, ResultCard } from '../common/InputField';
import { radiatorFields } from '../../constants/fieldMeta';
import { Grid3x3 } from 'lucide-react';

export function RadiatorTab() {
  const { state, dispatch } = useCalculator();
  const r = state.radiator;

  const setRadiator = (field: string, value: number | string) => {
    dispatch({ type: 'SET_RADIATOR', payload: { [field]: value } });
  };

  const frontalArea = (r.coreWidth / 1000) * (r.coreHeight / 1000);
  const coreVolume = frontalArea * (r.coreThickness / 1000);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
          <Grid3x3 className="text-rose-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Radiator Specification</h2>
          <p className="text-xs text-slate-500">Core geometry, tube, and fin parameters</p>
        </div>
      </div>

      <GlassCard>
        <SectionHeader title="Core Dimensions" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Core Width" value={r.coreWidth} onChange={(val) => setRadiator('coreWidth', val)} {...radiatorFields.coreWidth} />
          <InputField label="Core Height" value={r.coreHeight} onChange={(val) => setRadiator('coreHeight', val)} {...radiatorFields.coreHeight} />
          <InputField label="Core Thickness" value={r.coreThickness} onChange={(val) => setRadiator('coreThickness', val)} {...radiatorFields.coreThickness} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Tube Parameters" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Tube Width" value={r.tubeWidth} onChange={(val) => setRadiator('tubeWidth', val)} step={0.1} {...radiatorFields.tubeWidth} />
          <InputField label="Tube Height" value={r.tubeHeight} onChange={(val) => setRadiator('tubeHeight', val)} {...radiatorFields.tubeHeight} />
          <InputField label="Tube Pitch" value={r.tubePitch} onChange={(val) => setRadiator('tubePitch', val)} {...radiatorFields.tubePitch} />
          <InputField label="Tube Rows" value={r.tubeRows} onChange={(val) => setRadiator('tubeRows', val)} {...radiatorFields.tubeRows} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Fin Parameters" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Fin Type" value={r.finType} onChange={(val) => setRadiator('finType', val)} type="select" options={[
            { value: 'louvered', label: 'Louvered' },
            { value: 'plain', label: 'Plain' },
            { value: 'wavy', label: 'Wavy' },
            { value: 'offset_strip', label: 'Offset Strip' },
          ]} />
          <InputField label="Fin Pitch" value={r.finPitch} onChange={(val) => setRadiator('finPitch', val)} step={0.1} {...radiatorFields.finPitch} />
          <InputField label="Fin Thickness" value={r.finThickness} onChange={(val) => setRadiator('finThickness', val)} step={0.01} {...radiatorFields.finThickness} />
          <InputField label="Fin Density" value={r.finDensity} onChange={(val) => setRadiator('finDensity', val)} {...radiatorFields.finDensity} />
        </div>
      </GlassCard>

      {/* Live Geometry Preview */}
      <GlassCard>
        <SectionHeader title="Geometry Summary" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ResultCard label="Frontal Area" value={frontalArea} unit="m²" highlight />
          <ResultCard label="Core Volume" value={(coreVolume * 1e6).toFixed(0)} unit="cm³" />
          <ResultCard label="Core Dimensions" value={`${r.coreWidth}×${r.coreHeight}×${r.coreThickness}`} unit="mm" />
          <ResultCard label="Est. Tubes" value={Math.floor(r.coreHeight / r.tubePitch) * r.tubeRows} unit="total" />
        </div>
      </GlassCard>
    </div>
  );
}
