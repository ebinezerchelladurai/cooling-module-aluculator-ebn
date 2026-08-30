// ═══════════════════════════════════════════════════════════════
// Tab ⑧ — Auxiliary Coolers (Transmission Oil, Engine Oil, Condenser)
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, GlassCard } from '../common/InputField';
import { transmissionCoolerFields, engineOilCoolerFields, condenserFields } from '../../constants/fieldMeta';
import { Cog } from 'lucide-react';

export function AuxiliaryTab() {
  const { state, dispatch } = useCalculator();
  const aux = state.auxiliary;

  const setTrans = (field: string, value: number | string | boolean) => {
    dispatch({ type: 'SET_AUXILIARY', payload: { transmissionCooler: { ...aux.transmissionCooler, [field]: value } } });
  };
  const setOil = (field: string, value: number | string | boolean) => {
    dispatch({ type: 'SET_AUXILIARY', payload: { engineOilCooler: { ...aux.engineOilCooler, [field]: value } } });
  };
  const setCond = (field: string, value: number | string | boolean) => {
    dispatch({ type: 'SET_AUXILIARY', payload: { condenser: { ...aux.condenser, [field]: value } } });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <Cog className="text-amber-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Auxiliary Coolers</h2>
          <p className="text-xs text-slate-500">Transmission oil, engine oil, and A/C condenser</p>
        </div>
      </div>

      {/* Transmission Oil Cooler */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={aux.transmissionCooler.enabled} onChange={(e) => setTrans('enabled', e.target.checked)} className="sr-only peer" />
            <div className="w-9 h-5 bg-slate-700 peer-focus:ring-2 peer-focus:ring-cyan-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-cyan-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:rounded-full after:h-4 after:w-4 after:transition-all" />
          </label>
          <span className="text-sm font-medium text-slate-300">Transmission Oil Cooler</span>
        </div>
        {aux.transmissionCooler.enabled && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField label="Transmission Power" value={aux.transmissionCooler.transmissionPower} onChange={(val) => setTrans('transmissionPower', val)} {...transmissionCoolerFields.transmissionPower} />
            <InputField label="Transmission Efficiency" value={aux.transmissionCooler.transmissionEfficiency} onChange={(val) => setTrans('transmissionEfficiency', val)} {...transmissionCoolerFields.transmissionEfficiency} />
            <InputField label="Oil Inlet Temp" value={aux.transmissionCooler.oilInletTemp} onChange={(val) => setTrans('oilInletTemp', val)} {...transmissionCoolerFields.oilInletTemp} />
            <InputField label="Oil Outlet Temp" value={aux.transmissionCooler.oilOutletTemp} onChange={(val) => setTrans('oilOutletTemp', val)} {...transmissionCoolerFields.oilOutletTemp} />
            <InputField label="Oil Flow Rate" value={aux.transmissionCooler.oilFlowRate} onChange={(val) => setTrans('oilFlowRate', val)} {...transmissionCoolerFields.oilFlowRate} />
            <InputField label="Oil Cp" value={aux.transmissionCooler.oilCp} onChange={(val) => setTrans('oilCp', val)} {...transmissionCoolerFields.oilCp} />
            <InputField label="Max Oil Temp" value={aux.transmissionCooler.maxOilTemp} onChange={(val) => setTrans('maxOilTemp', val)} {...transmissionCoolerFields.maxOilTemp} />
          </div>
        )}
      </GlassCard>

      {/* Engine Oil Cooler */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={aux.engineOilCooler.enabled} onChange={(e) => setOil('enabled', e.target.checked)} className="sr-only peer" />
            <div className="w-9 h-5 bg-slate-700 peer-focus:ring-2 peer-focus:ring-cyan-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-cyan-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:rounded-full after:h-4 after:w-4 after:transition-all" />
          </label>
          <span className="text-sm font-medium text-slate-300">Engine Oil Cooler</span>
        </div>
        {aux.engineOilCooler.enabled && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField label="Cooler Type" value={aux.engineOilCooler.coolerType} onChange={(val) => setOil('coolerType', val)} type="select" options={[
              { value: 'water_to_oil', label: 'Water-to-Oil' },
              { value: 'air_to_oil', label: 'Air-to-Oil' },
              { value: 'plate', label: 'Plate Heat Exchanger' },
              { value: 'stacked_plate', label: 'Stacked Plate Cooler' },
            ]} />
            <InputField label="Oil Inlet Temp" value={aux.engineOilCooler.oilInletTemp} onChange={(val) => setOil('oilInletTemp', val)} {...engineOilCoolerFields.oilInletTemp} />
            <InputField label="Oil Outlet Temp" value={aux.engineOilCooler.oilOutletTemp} onChange={(val) => setOil('oilOutletTemp', val)} {...engineOilCoolerFields.oilOutletTemp} />
            <InputField label="Oil Flow Rate" value={aux.engineOilCooler.oilFlowRate} onChange={(val) => setOil('oilFlowRate', val)} {...engineOilCoolerFields.oilFlowRate} />
            <InputField label="Oil Cp" value={aux.engineOilCooler.oilCp} onChange={(val) => setOil('oilCp', val)} {...engineOilCoolerFields.oilCp} />
            <InputField label="Max Oil Temp" value={aux.engineOilCooler.maxOilTemp} onChange={(val) => setOil('maxOilTemp', val)} {...engineOilCoolerFields.maxOilTemp} />
          </div>
        )}
      </GlassCard>

      {/* A/C Condenser */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={aux.condenser.enabled} onChange={(e) => setCond('enabled', e.target.checked)} className="sr-only peer" />
            <div className="w-9 h-5 bg-slate-700 peer-focus:ring-2 peer-focus:ring-cyan-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-cyan-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:rounded-full after:h-4 after:w-4 after:transition-all" />
          </label>
          <span className="text-sm font-medium text-slate-300">A/C Condenser</span>
        </div>
        {aux.condenser.enabled && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField label="Cooling Capacity" value={aux.condenser.coolingCapacity} onChange={(val) => setCond('coolingCapacity', val)} {...condenserFields.coolingCapacity} />
            <InputField label="Refrigerant Type" value={aux.condenser.refrigerantType} onChange={(val) => setCond('refrigerantType', val)} type="select" options={[
              { value: 'R134a', label: 'R134a' },
              { value: 'R1234yf', label: 'R1234yf' },
              { value: 'R744', label: 'R744 (CO₂)' },
            ]} />
            <InputField label="Condensing Temp" value={aux.condenser.condensingTemp} onChange={(val) => setCond('condensingTemp', val)} {...condenserFields.condensingTemp} />
            <InputField label="Airflow Required" value={aux.condenser.airflowRequired} onChange={(val) => setCond('airflowRequired', val)} {...condenserFields.airflowRequired} />
          </div>
        )}
      </GlassCard>
    </div>
  );
}
