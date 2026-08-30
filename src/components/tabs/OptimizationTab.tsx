// ═══════════════════════════════════════════════════════════════
// Tab ⑫ — Optimization
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { GlassCard, SectionHeader, StatusBadge } from '../common/InputField';
import { Sparkles, Trophy } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ScatterChart, Scatter, ZAxis } from 'recharts';

export function OptimizationTab() {
  const { state, dispatch } = useCalculator();
  const r = state.results;

  const configs = r?.configurations ?? [];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <Sparkles className="text-purple-400" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">Design Optimization</h2>
            <p className="text-xs text-slate-500">Parametric sweep for optimal radiator configuration</p>
          </div>
        </div>
        <button
          onClick={() => dispatch({ type: 'OPTIMIZE' })}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/20 transition-all duration-300 hover:shadow-purple-500/30 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Sparkles size={16} />
          Optimize Design
        </button>
      </div>

      {/* Optimization description */}
      <GlassCard>
        <SectionHeader title="Optimization Objective" subtitle="Minimize: Mass + Cost + PressureDrop + PackagingPenalty" />
        <div className="text-xs text-slate-400 space-y-1">
          <p><strong className="text-slate-300">Constraints:</strong> Q_available ≥ Q_required, T_coolant ≤ T_max, ΔP ≤ ΔP_max</p>
          <p>The optimizer varies radiator width, height, thickness, and tube rows to find the best engineering compromise.</p>
        </div>
      </GlassCard>

      {configs.length === 0 ? (
        <GlassCard className="text-center py-16">
          <div className="text-6xl mb-4">🔬</div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No Optimization Results</h3>
          <p className="text-sm text-slate-500 mb-6">Click "Optimize Design" to generate scored configurations.</p>
        </GlassCard>
      ) : (
        <>
          {/* Best configuration highlight */}
          {configs[0] && (
            <GlassCard className="border-emerald-500/20 bg-gradient-to-br from-slate-800/50 to-emerald-900/10">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="text-emerald-400" size={18} />
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Recommended Configuration — {configs[0].id}</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Core Size</div>
                  <div className="text-slate-200 font-bold">{configs[0].width}×{configs[0].height}×{configs[0].thickness} mm</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Rows</div>
                  <div className="text-slate-200 font-bold">{configs[0].rows}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Heat Rejection</div>
                  <div className="text-cyan-400 font-bold">{configs[0].heatRejection.toFixed(1)} kW</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Thermal Margin</div>
                  <div className={`font-bold ${configs[0].thermalMargin >= 10 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {configs[0].thermalMargin.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Mass</div>
                  <div className="text-slate-200">{configs[0].mass.toFixed(1)} kg</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Air ΔP</div>
                  <div className="text-slate-200">{configs[0].airPressureDrop.toFixed(0)} Pa</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Fan Power</div>
                  <div className="text-slate-200">{configs[0].fanRequirement.toFixed(2)} kW</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Score</div>
                  <div className="text-slate-200">{configs[0].overallScore.toFixed(1)}</div>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Configuration Table */}
          <GlassCard>
            <SectionHeader title="Configuration Comparison" subtitle={`${configs.length} configurations evaluated`} />
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-slate-500 uppercase tracking-wider border-b border-slate-700/50">
                    <th className="py-2 pr-2">Config</th>
                    <th className="py-2 pr-2">Width</th>
                    <th className="py-2 pr-2">Height</th>
                    <th className="py-2 pr-2">Thick.</th>
                    <th className="py-2 pr-2">Rows</th>
                    <th className="py-2 pr-2">Heat Rej.</th>
                    <th className="py-2 pr-2">Margin</th>
                    <th className="py-2 pr-2">Air ΔP</th>
                    <th className="py-2 pr-2">Mass</th>
                    <th className="py-2 pr-2">Cost Idx</th>
                    <th className="py-2 pr-2">Score</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {configs.map((c, i) => (
                    <tr key={c.id} className={`border-b border-slate-700/20 ${i === 0 ? 'bg-emerald-500/5' : ''}`}>
                      <td className="py-2 pr-2 font-bold text-slate-300">{c.id}</td>
                      <td className="py-2 pr-2 text-slate-400">{c.width}</td>
                      <td className="py-2 pr-2 text-slate-400">{c.height}</td>
                      <td className="py-2 pr-2 text-slate-400">{c.thickness}</td>
                      <td className="py-2 pr-2 text-slate-400">{c.rows}</td>
                      <td className="py-2 pr-2 text-cyan-400">{c.heatRejection.toFixed(1)} kW</td>
                      <td className={`py-2 pr-2 font-semibold ${c.thermalMargin >= 10 ? 'text-emerald-400' : c.thermalMargin >= 0 ? 'text-amber-400' : 'text-red-400'}`}>
                        {c.thermalMargin.toFixed(1)}%
                      </td>
                      <td className="py-2 pr-2 text-slate-400">{c.airPressureDrop.toFixed(0)} Pa</td>
                      <td className="py-2 pr-2 text-slate-400">{c.mass.toFixed(1)} kg</td>
                      <td className="py-2 pr-2 text-slate-400">{c.costIndex.toFixed(0)}</td>
                      <td className="py-2 pr-2 text-slate-200 font-semibold">{c.overallScore.toFixed(1)}</td>
                      <td className="py-2">
                        <StatusBadge status={c.thermalMargin >= 10 ? 'pass' : c.thermalMargin >= 0 ? 'warning' : 'fail'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Optimization Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <SectionHeader title="Heat Rejection vs Score" />
              <ResponsiveContainer width="100%" height={250}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="heatRejection" name="Heat Rejection" unit=" kW" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis dataKey="overallScore" name="Score" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <ZAxis dataKey="mass" range={[50, 200]} name="Mass" unit=" kg" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
                  <Scatter data={configs} fill="#06b6d4" />
                </ScatterChart>
              </ResponsiveContainer>
            </GlassCard>

            <GlassCard>
              <SectionHeader title="Thermal Margin by Configuration" />
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={configs}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="id" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="thermalMargin" name="Thermal Margin (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>
        </>
      )}
    </div>
  );
}
