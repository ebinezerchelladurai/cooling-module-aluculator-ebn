// ═══════════════════════════════════════════════════════════════
// Tab ⑦ — Fan Inputs
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { InputField, SectionHeader, GlassCard } from '../common/InputField';
import { fanFields } from '../../constants/fieldMeta';
import { Fan } from 'lucide-react';

export function FanTab() {
  const { state, dispatch } = useCalculator();
  const f = state.fan;

  const setFan = (field: string, value: number | string) => {
    dispatch({ type: 'SET_FAN', payload: { [field]: value } });
  };

  const updateControlTemp = (index: number, value: number) => {
    const temps = [...f.controlTemps];
    temps[index] = value;
    dispatch({ type: 'SET_FAN', payload: { controlTemps: temps } });
  };

  const updateControlSpeed = (index: number, value: number) => {
    const speeds = [...f.controlSpeeds];
    speeds[index] = value;
    dispatch({ type: 'SET_FAN', payload: { controlSpeeds: speeds } });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/20">
          <Fan className="text-teal-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Fan System</h2>
          <p className="text-xs text-slate-500">Fan type, sizing, and control strategy</p>
        </div>
      </div>

      <GlassCard>
        <SectionHeader title="Fan Configuration" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Fan Type" value={f.fanType} onChange={(val) => setFan('fanType', val)} type="select" options={[
            { value: 'mechanical', label: 'Mechanical (Belt/Gear Drive)' },
            { value: 'electric', label: 'Electric' },
            { value: 'hydraulic', label: 'Hydraulic' },
          ]} />
          <InputField label="Fan Diameter" value={f.diameter} onChange={(val) => setFan('diameter', val)} {...fanFields.diameter} />
          <InputField label="Blade Count" value={f.bladeCount} onChange={(val) => setFan('bladeCount', val)} {...fanFields.bladeCount} />
          <InputField label="Blade Pitch" value={f.pitch} onChange={(val) => setFan('pitch', val)} {...fanFields.pitch} />
          <InputField label="Fan Efficiency" value={f.efficiency} onChange={(val) => setFan('efficiency', val)} step={0.01} {...fanFields.efficiency} />
          <InputField label="Fan Speed" value={f.rpm} onChange={(val) => setFan('rpm', val)} {...fanFields.rpm} />
          <InputField label="Shroud Efficiency" value={f.shroudEfficiency} onChange={(val) => setFan('shroudEfficiency', val)} step={0.01} {...fanFields.shroudEfficiency} />
          <InputField label="Fan Quantity" value={f.quantity} onChange={(val) => setFan('quantity', val)} {...fanFields.quantity} />
          <InputField label="Max Fan Power" value={f.maxPower} onChange={(val) => setFan('maxPower', val)} step={0.5} {...fanFields.maxPower} />
        </div>
      </GlassCard>

      {f.fanType === 'electric' && (
        <GlassCard>
          <SectionHeader title="Electric Fan Parameters" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField label="Motor Efficiency" value={f.motorEfficiency} onChange={(val) => setFan('motorEfficiency', val)} step={0.01} {...fanFields.motorEfficiency} />
            <InputField label="System Voltage" value={f.voltage} onChange={(val) => setFan('voltage', val)} {...fanFields.voltage} />
          </div>
        </GlassCard>
      )}

      <GlassCard>
        <SectionHeader title="Fan Control Strategy" subtitle="Temperature-based fan staging (configurable)" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-700/50">
                <th className="py-2 pr-4">Stage</th>
                <th className="py-2 pr-4">Coolant Temp (°C)</th>
                <th className="py-2 pr-4">Fan Speed (%)</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {f.controlTemps.map((temp, i) => (
                <tr key={i} className="border-b border-slate-700/20">
                  <td className="py-2 pr-4 text-slate-400">{i === 0 ? 'OFF' : `Stage ${i}`}</td>
                  <td className="py-2 pr-4">
                    <input
                      type="number"
                      value={temp}
                      onChange={(e) => updateControlTemp(i, parseFloat(e.target.value) || 0)}
                      className="w-20 bg-slate-800/80 border border-slate-600/50 rounded px-2 py-1 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 pr-4">
                    <input
                      type="number"
                      value={f.controlSpeeds[i]}
                      onChange={(e) => updateControlSpeed(i, parseFloat(e.target.value) || 0)}
                      className="w-20 bg-slate-800/80 border border-slate-600/50 rounded px-2 py-1 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 text-slate-500 text-xs">
                    {f.controlSpeeds[i] === 0 ? '→ Fan OFF' : `→ Fan ${f.controlSpeeds[i]}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Visual strategy indicator */}
        <div className="mt-4 flex items-center gap-1">
          {f.controlTemps.map((temp, i) => {
            const speed = f.controlSpeeds[i];
            const intensity = speed / 100;
            return (
              <div key={i} className="flex-1 text-center">
                <div
                  className="h-8 rounded-md transition-all duration-300 flex items-center justify-center text-xs font-bold"
                  style={{
                    backgroundColor: speed === 0
                      ? 'rgba(100,116,139,0.3)'
                      : `rgba(6,182,212,${0.15 + intensity * 0.5})`,
                    borderWidth: 1,
                    borderColor: speed === 0
                      ? 'rgba(100,116,139,0.2)'
                      : `rgba(6,182,212,${0.2 + intensity * 0.3})`,
                  }}
                >
                  <span className={speed === 0 ? 'text-slate-500' : 'text-cyan-300'}>
                    {speed}%
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1">{temp}°C</div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
