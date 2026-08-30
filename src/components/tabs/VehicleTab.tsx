// ═══════════════════════════════════════════════════════════════
// Tab ① — Vehicle Inputs
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, SectionHeader, GlassCard } from '../common/InputField';
import { vehicleFields } from '../../constants/fieldMeta';
import { VEHICLE_CATEGORY_THRESHOLDS } from '../../constants/defaults';
import { Truck } from 'lucide-react';

export function VehicleTab() {
  const { state, dispatch } = useCalculator();
  const v = state.vehicle;

  const setVehicle = (field: string, value: number | string) => {
    dispatch({ type: 'SET_VEHICLE', payload: { [field]: value } });
  };

  // Auto-classify vehicle category
  const autoCategory = VEHICLE_CATEGORY_THRESHOLDS.find(t => v.gvw <= t.maxGVW);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <Truck className="text-cyan-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Vehicle Specification</h2>
          <p className="text-xs text-slate-500">Define the truck platform and operating parameters</p>
        </div>
      </div>

      <GlassCard>
        <SectionHeader title="Vehicle Classification" subtitle="Select or auto-detect vehicle category" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Vehicle Type"
            value={v.vehicleType}
            onChange={(val) => setVehicle('vehicleType', val)}
            type="select"
            options={[
              { value: 'light', label: 'Light Truck (< 7.5 t)' },
              { value: 'medium', label: 'Medium Truck (7.5–16 t)' },
              { value: 'heavy', label: 'Heavy Truck (16–40 t)' },
              { value: 'heavy_duty', label: 'Heavy-Duty / Special (> 40 t)' },
            ]}
          />
          <InputField label="Gross Vehicle Weight" value={v.gvw} onChange={(val) => setVehicle('gvw', val)} {...vehicleFields.gvw} />
          <InputField label="Payload" value={v.payload} onChange={(val) => setVehicle('payload', val)} {...vehicleFields.payload} />
        </div>
        {autoCategory && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-slate-700/30 border border-slate-600/20 text-xs text-slate-400">
            <span className="text-cyan-400 font-medium">Auto-classified:</span> {autoCategory.label} (GVW {v.gvw.toLocaleString()} kg)
          </div>
        )}
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Vehicle Dimensions" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Length" value={v.length} onChange={(val) => setVehicle('length', val)} {...vehicleFields.length} />
          <InputField label="Width" value={v.width} onChange={(val) => setVehicle('width', val)} {...vehicleFields.width} />
          <InputField label="Height" value={v.height} onChange={(val) => setVehicle('height', val)} {...vehicleFields.height} />
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Performance & Duty Cycle" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Maximum Speed" value={v.maxSpeed} onChange={(val) => setVehicle('maxSpeed', val)} {...vehicleFields.maxSpeed} />
          <InputField label="Typical Operating Speed" value={v.typicalSpeed} onChange={(val) => setVehicle('typicalSpeed', val)} {...vehicleFields.typicalSpeed} />
          <InputField label="Gradeability" value={v.gradeability} onChange={(val) => setVehicle('gradeability', val)} {...vehicleFields.gradeability} />
          <InputField label="Maximum Grade" value={v.maxGrade} onChange={(val) => setVehicle('maxGrade', val)} {...vehicleFields.maxGrade} />
          <InputField label="Duty Cycle" value={v.dutyCycle} onChange={(val) => setVehicle('dutyCycle', val)} type="select" options={[
            { value: 'highway', label: 'Highway' },
            { value: 'urban', label: 'Urban' },
            { value: 'offroad', label: 'Off-Road' },
            { value: 'mixed', label: 'Mixed' },
          ]} />
          <InputField label="Engine Location" value={v.engineLocation} onChange={(val) => setVehicle('engineLocation', val)} type="select" options={[
            { value: 'front', label: 'Front' },
            { value: 'rear', label: 'Rear' },
          ]} />
          <InputField label="Cooling Module Location" value={v.coolingModuleLocation} onChange={(val) => setVehicle('coolingModuleLocation', val)} type="select" options={[
            { value: 'front', label: 'Front' },
            { value: 'side', label: 'Side' },
            { value: 'rear', label: 'Rear' },
          ]} />
        </div>
      </GlassCard>
    </div>
  );
}
