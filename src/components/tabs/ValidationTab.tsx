// ═══════════════════════════════════════════════════════════════
// Tab ⑪ — Validation
// ═══════════════════════════════════════════════════════════════

import { useState } from 'react';
import { useCalculator } from '../../context/CalculatorContext';
import { GlassCard, StatusBadge, SectionHeader, ResultCard } from '../common/InputField';
import { ShieldCheck, Plus, Trash2 } from 'lucide-react';
import { rankDesignCases } from '../../calculations/designCases';
import { getRecommendedActions } from '../../calculations/thermalMargin';

export function ValidationTab() {
  const { state, dispatch } = useCalculator();
  const r = state.results;
  const [newCaseName, setNewCaseName] = useState('');

  const addDesignCase = () => {
    if (!newCaseName.trim()) return;
    const dc = {
      id: `case_${Date.now()}`,
      name: newCaseName,
      ambientTemp: 40,
      altitude: 0,
      vehicleSpeed: 60,
      engineLoad: 100,
      description: '',
    };
    dispatch({ type: 'ADD_DESIGN_CASE', payload: dc });
    setNewCaseName('');
  };

  const rankedCases = r ? rankDesignCases(state.designCases, state) : [];
  const actions = r ? getRecommendedActions(r.thermalMargin.margin) : [];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <ShieldCheck className="text-emerald-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Design Validation</h2>
          <p className="text-xs text-slate-500">13-point design check and design case analysis</p>
        </div>
      </div>

      {/* Validation Checks */}
      {r ? (
        <>
          <GlassCard>
            <SectionHeader title="Validation Checklist" subtitle={`${r.validationChecks.filter(c => c.status === 'pass').length}/${r.validationChecks.length} checks passed`} />
            <div className="space-y-2">
              {r.validationChecks.map((check) => (
                <div key={check.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all
                  ${check.status === 'pass' ? 'bg-emerald-500/5 border-emerald-500/10' :
                    check.status === 'warning' ? 'bg-amber-500/5 border-amber-500/10' :
                    'bg-red-500/5 border-red-500/10'}`}>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={check.status} />
                    <div>
                      <div className="text-sm text-slate-200 font-medium">{check.name}</div>
                      <div className="text-xs text-slate-500">{check.message}</div>
                      {check.recommendation && (
                        <div className="text-xs text-amber-400/80 mt-0.5">💡 {check.recommendation}</div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-slate-300 tabular-nums">{check.value} {check.unit}</div>
                    <div className="text-xs text-slate-500">Limit: {check.limit} {check.unit}</div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Recommended Actions */}
          {actions.length > 0 && (
            <GlassCard className="border-amber-500/20">
              <SectionHeader title="Recommended Actions" />
              <ul className="space-y-1.5">
                {actions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-amber-400 mt-0.5">•</span>
                    {action}
                  </li>
                ))}
              </ul>
            </GlassCard>
          )}
        </>
      ) : (
        <GlassCard className="text-center py-12">
          <p className="text-slate-500">Run a calculation first to see validation results.</p>
        </GlassCard>
      )}

      {/* Design Cases */}
      <GlassCard>
        <SectionHeader title="Design Cases" subtitle="Multiple operating conditions for worst-case identification" />

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-700/50">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Ambient (°C)</th>
                <th className="py-2 pr-3">Altitude (m)</th>
                <th className="py-2 pr-3">Speed (km/h)</th>
                <th className="py-2 pr-3">Load (%)</th>
                {rankedCases.length > 0 && <th className="py-2 pr-3">Severity</th>}
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {state.designCases.map((dc) => {
                const ranked = rankedCases.find(rc => rc.designCase.id === dc.id);
                return (
                  <tr key={dc.id} className="border-b border-slate-700/20">
                    <td className="py-2 pr-3 text-slate-300 font-medium">{dc.name}</td>
                    <td className="py-2 pr-3 text-slate-400">{dc.ambientTemp}</td>
                    <td className="py-2 pr-3 text-slate-400">{dc.altitude}</td>
                    <td className="py-2 pr-3 text-slate-400">{dc.vehicleSpeed}</td>
                    <td className="py-2 pr-3 text-slate-400">{dc.engineLoad}</td>
                    {rankedCases.length > 0 && (
                      <td className="py-2 pr-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          ranked?.rank === 1 ? 'bg-red-500/20 text-red-400' :
                          ranked?.rank === 2 ? 'bg-amber-500/20 text-amber-400' :
                          'bg-slate-700/30 text-slate-400'
                        }`}>
                          #{ranked?.rank ?? '—'} {ranked?.rank === 1 ? '(WORST)' : ''}
                        </span>
                      </td>
                    )}
                    <td className="py-2">
                      <button onClick={() => dispatch({ type: 'REMOVE_DESIGN_CASE', payload: dc.id })}
                        className="text-slate-500 hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <input
            type="text"
            value={newCaseName}
            onChange={(e) => setNewCaseName(e.target.value)}
            placeholder="New case name..."
            className="flex-1 bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none"
          />
          <button onClick={addDesignCase}
            className="flex items-center gap-1 px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 rounded-lg text-sm font-medium transition-colors">
            <Plus size={14} /> Add Case
          </button>
        </div>
      </GlassCard>

      {/* Worst Case Indicator */}
      {r?.worstCase && (
        <GlassCard className="border-red-500/20">
          <SectionHeader title="Worst Thermal Case" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Case" value={r.worstCase.name} />
            <ResultCard label="Ambient" value={r.worstCase.ambientTemp} unit="°C" highlight />
            <ResultCard label="Altitude" value={r.worstCase.altitude} unit="m" />
            <ResultCard label="Vehicle Speed" value={r.worstCase.vehicleSpeed} unit="km/h" />
          </div>
        </GlassCard>
      )}
    </div>
  );
}
