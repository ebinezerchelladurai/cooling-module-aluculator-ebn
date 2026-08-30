// ═══════════════════════════════════════════════════════════════
// Tab ⑨ — Results Dashboard
// ═══════════════════════════════════════════════════════════════

import { useCalculator } from '../../context/CalculatorContext';
import { GlassCard, ResultCard, StatusBadge, SectionHeader } from '../common/InputField';
import { BarChart3, Calculator } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, Legend, LineChart, Line } from 'recharts';

const CHART_COLORS = ['#06b6d4', '#f97316', '#a78bfa', '#f59e0b', '#64748b', '#10b981', '#ef4444'];

export function ResultsTab() {
  const { state, dispatch } = useCalculator();
  const r = state.results;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
            <BarChart3 className="text-cyan-400" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">Cooling Module Results</h2>
            <p className="text-xs text-slate-500">Performance dashboard and design recommendation</p>
          </div>
        </div>
        <button
          onClick={() => dispatch({ type: 'CALCULATE' })}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:shadow-cyan-500/30 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Calculator size={16} />
          Calculate
        </button>
      </div>

      {!r ? (
        <GlassCard className="text-center py-16">
          <div className="text-6xl mb-4">⚙️</div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No Results Yet</h3>
          <p className="text-sm text-slate-500 mb-6">Configure your inputs in the tabs above, then click Calculate.</p>
          <button
            onClick={() => dispatch({ type: 'CALCULATE' })}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl shadow-lg transition-all duration-300"
          >
            Run Calculation
          </button>
        </GlassCard>
      ) : (
        <>
          {/* Status Banner */}
          <div className={`rounded-2xl p-4 border ${
            r.designStatus === 'pass' ? 'bg-emerald-500/5 border-emerald-500/20' :
            r.designStatus === 'warning' ? 'bg-amber-500/5 border-amber-500/20' :
            'bg-red-500/5 border-red-500/20'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <StatusBadge status={r.designStatus} />
                <span className="text-sm text-slate-300">{r.thermalMargin.message}</span>
              </div>
              <span className="text-xs text-slate-500">{r.designLevel.toUpperCase()} CALCULATION</span>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <ResultCard label="Engine Power" value={state.engine.maxPower} unit="kW" />
            <ResultCard label="Required Heat Rejection" value={r.heatRejection.radiatorHeatRejection} unit="kW" highlight />
            <ResultCard label="Radiator Capacity" value={r.radiatorSizing.calculatedHeatRejection} unit="kW" highlight />
            <ResultCard label="Thermal Margin" value={r.thermalMargin.margin} unit="%" highlight={r.thermalMargin.margin >= 10} />
            <ResultCard label="Coolant Flow" value={r.coolantFlow.volumetricFlow} unit="L/min" />
            <ResultCard label="Airflow" value={r.airSide.airVolumetricFlow} unit="m³/h" />
          </div>

          {/* Detailed Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Radiator */}
            <GlassCard>
              <SectionHeader title="Radiator" />
              <div className="grid grid-cols-2 gap-3">
                <ResultCard label="Core Size" value={`${state.radiator.coreWidth}×${state.radiator.coreHeight}×${state.radiator.coreThickness}`} unit="mm" />
                <ResultCard label="Frontal Area" value={r.airSide.frontalArea} unit="m²" />
                <ResultCard label="LMTD" value={r.radiatorSizing.lmtd} unit="°C" />
                <ResultCard label="Overall U" value={r.radiatorSizing.overallU} unit="W/(m²·K)" />
                <ResultCard label="Coolant ΔP" value={r.pressureDrop.radiatorCoolant} unit="kPa" />
                <ResultCard label="Air ΔP" value={r.pressureDrop.radiatorAir} unit="Pa" />
              </div>
            </GlassCard>

            {/* Fan */}
            <GlassCard>
              <SectionHeader title="Fan System" />
              <div className="grid grid-cols-2 gap-3">
                <ResultCard label="Fan Diameter" value={r.fan.fanDiameter} unit="mm" />
                <ResultCard label="Fan Speed" value={r.fan.fanRPM} unit="RPM" />
                <ResultCard label="Fan Pressure" value={r.fan.fanPressure} unit="Pa" />
                <ResultCard label="Shaft Power" value={r.fan.shaftPower} unit="kW" />
                <ResultCard label="Motor Power" value={r.fan.motorPower} unit="kW" highlight />
                <ResultCard label="Quantity" value={r.fan.recommendedQuantity} />
              </div>
            </GlassCard>

            {/* CAC */}
            {state.cac.enabled && (
              <GlassCard>
                <SectionHeader title="Charge Air Cooler" />
                <div className="grid grid-cols-2 gap-3">
                  <ResultCard label="Heat Rejection" value={r.cac.heatRejection} unit="kW" highlight />
                  <ResultCard label="Effectiveness" value={(r.cac.effectiveness * 100)} unit="%" />
                  <ResultCard label="Outlet Temp" value={r.cac.outletTemp} unit="°C" />
                  <ResultCard label="Pressure Drop" value={r.cac.pressureDrop} unit="kPa" />
                </div>
              </GlassCard>
            )}

            {/* Auxiliary */}
            <GlassCard>
              <SectionHeader title="Auxiliary Coolers" />
              <div className="grid grid-cols-2 gap-3">
                {state.auxiliary.transmissionCooler.enabled && (
                  <ResultCard label="Trans. Oil Cooler" value={r.transmissionCooler.heatRejection} unit="kW" />
                )}
                {state.auxiliary.engineOilCooler.enabled && (
                  <ResultCard label="Engine Oil Cooler" value={r.engineOilCooler.heatRejection} unit="kW" />
                )}
                <ResultCard label="Total Module Heat" value={r.totalHeatRejection} unit="kW" highlight />
                <ResultCard label="Total Air ΔP" value={r.pressureDrop.totalModuleAir} unit="Pa" />
              </div>
            </GlassCard>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Heat Distribution Pie */}
            <GlassCard>
              <SectionHeader title="Heat Distribution" />
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Radiator', value: r.heatRejection.radiatorHeatRejection },
                      { name: 'Exhaust', value: r.heatRejection.exhaustHeat },
                      { name: 'CAC', value: r.cac.heatRejection },
                      { name: 'Oil', value: r.heatRejection.oilHeat },
                      { name: 'Radiation', value: r.heatRejection.radiationLoss },
                    ]}
                    cx="50%" cy="50%" outerRadius={90} innerRadius={50}
                    paddingAngle={2} dataKey="value"
                    stroke="none"
                  >
                    {CHART_COLORS.map((color, i) => <Cell key={i} fill={color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                </PieChart>
              </ResponsiveContainer>
            </GlassCard>

            {/* Configuration Comparison */}
            {r.configurations.length > 0 && (
              <GlassCard>
                <SectionHeader title="Configuration Comparison" subtitle="Top scored radiator configurations" />
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={r.configurations.slice(0, 6)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="id" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="heatRejection" name="Heat Rejection (kW)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="thermalMargin" name="Margin (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            )}
          </div>

          {/* Cooling Module Stack — Air Temperature Progression */}
          <GlassCard>
            <SectionHeader title="Cooling Module Stack" subtitle="Air temperature rise through serial heat exchangers" />
            <div className="flex items-center gap-0 overflow-x-auto py-4">
              {/* Ambient Air In */}
              <div className="flex flex-col items-center min-w-[80px]">
                <div className="text-xs text-slate-500 mb-1">Ambient</div>
                <div className="w-14 h-14 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-400">{state.environment.ambientTemp}°C</span>
                </div>
              </div>

              {/* Arrow */}
              <div className="flex-shrink-0 w-8 flex items-center justify-center text-slate-600 text-lg">→</div>

              {/* Condenser */}
              {state.auxiliary.condenser.enabled && (
                <>
                  <div className="flex flex-col items-center min-w-[100px]">
                    <div className="text-xs text-slate-500 mb-1">Condenser</div>
                    <div className="w-full px-3 py-3 rounded-xl bg-violet-500/10 border border-violet-500/20 text-center">
                      <div className="text-xs text-violet-400">+{(r.stackedHX.airTempAfterCondenser - state.environment.ambientTemp).toFixed(1)}°C</div>
                      <div className="text-sm font-bold text-violet-300">{r.stackedHX.airTempAfterCondenser.toFixed(1)}°C</div>
                    </div>
                  </div>
                  <div className="flex-shrink-0 w-8 flex items-center justify-center text-slate-600 text-lg">→</div>
                </>
              )}

              {/* CAC */}
              {state.cac.enabled && (
                <>
                  <div className="flex flex-col items-center min-w-[100px]">
                    <div className="text-xs text-slate-500 mb-1">CAC</div>
                    <div className="w-full px-3 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                      <div className="text-xs text-amber-400">+{(r.stackedHX.airTempAfterCAC - r.stackedHX.effectiveCACairInlet).toFixed(1)}°C</div>
                      <div className="text-sm font-bold text-amber-300">{r.stackedHX.airTempAfterCAC.toFixed(1)}°C</div>
                    </div>
                  </div>
                  <div className="flex-shrink-0 w-8 flex items-center justify-center text-slate-600 text-lg">→</div>
                </>
              )}

              {/* Radiator */}
              <div className="flex flex-col items-center min-w-[100px]">
                <div className="text-xs text-slate-500 mb-1">Radiator</div>
                <div className="w-full px-3 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-center">
                  <div className="text-xs text-cyan-400">+{(r.stackedHX.airTempAfterRadiator - r.stackedHX.effectiveRadiatorAirInlet).toFixed(1)}°C</div>
                  <div className="text-sm font-bold text-cyan-300">{r.stackedHX.airTempAfterRadiator.toFixed(1)}°C</div>
                </div>
              </div>

              <div className="flex-shrink-0 w-8 flex items-center justify-center text-slate-600 text-lg">→</div>

              {/* Oil Cooler */}
              {(state.auxiliary.transmissionCooler.enabled || state.auxiliary.engineOilCooler.enabled) && (
                <>
                  <div className="flex flex-col items-center min-w-[100px]">
                    <div className="text-xs text-slate-500 mb-1">Oil Cooler</div>
                    <div className="w-full px-3 py-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-center">
                      <div className="text-xs text-orange-400">+{(r.stackedHX.airTempAfterOilCooler - r.stackedHX.airTempAfterRadiator).toFixed(1)}°C</div>
                      <div className="text-sm font-bold text-orange-300">{r.stackedHX.airTempAfterOilCooler.toFixed(1)}°C</div>
                    </div>
                  </div>
                  <div className="flex-shrink-0 w-8 flex items-center justify-center text-slate-600 text-lg">→</div>
                </>
              )}

              {/* Air Out */}
              <div className="flex flex-col items-center min-w-[80px]">
                <div className="text-xs text-slate-500 mb-1">Exit</div>
                <div className="w-14 h-14 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
                  <span className="text-sm font-bold text-red-400">{r.stackedHX.airTempAfterOilCooler.toFixed(0)}°C</span>
                </div>
              </div>
            </div>
            <div className="mt-2 px-3 py-2 rounded-lg bg-slate-700/20 text-xs text-slate-400">
              Effective radiator air inlet: <span className="text-cyan-400 font-medium">{r.stackedHX.effectiveRadiatorAirInlet.toFixed(1)}°C</span>
              {state.cac.enabled && <> | Effective CAC air inlet: <span className="text-amber-400 font-medium">{r.stackedHX.effectiveCACairInlet.toFixed(1)}°C</span></>}
              {' '}| Total air rise: <span className="text-red-400 font-medium">{(r.stackedHX.airTempAfterOilCooler - state.environment.ambientTemp).toFixed(1)}°C</span>
            </div>
          </GlassCard>

          {/* Fan Control Strategy Chart */}
          <GlassCard>
            <SectionHeader title="Fan Control Strategy" subtitle="Temperature vs fan speed staging" />
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={state.fan.controlTemps.map((temp, i) => ({
                temp,
                speed: state.fan.controlSpeeds[i],
                label: i === 0 ? 'OFF' : `Stage ${i}`,
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="temp" tick={{ fill: '#94a3b8', fontSize: 11 }} label={{ value: 'Coolant Temp (°C)', position: 'insideBottom', offset: -3, fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 100]} label={{ value: 'Fan Speed (%)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="stepAfter" dataKey="speed" stroke="#06b6d4" strokeWidth={2.5} dot={{ fill: '#06b6d4', r: 5 }} activeDot={{ r: 7, fill: '#22d3ee' }} />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>

          {/* Cooling Module Recommendation */}
          <GlassCard className="border-cyan-500/20 bg-gradient-to-br from-slate-800/50 to-cyan-900/10">
            <div className="text-center mb-4">
              <h3 className="text-lg font-bold text-cyan-400 tracking-wider uppercase">Cooling Module Recommendation</h3>
              <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent mt-2" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1 text-sm font-mono">
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Engine Power</span>
                <span className="text-slate-200">{state.engine.maxPower} kW</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Design Ambient</span>
                <span className="text-slate-200">{state.environment.ambientTemp} °C</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Design Altitude</span>
                <span className="text-slate-200">{state.environment.altitude} m</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Required Heat Rejection</span>
                <span className="text-cyan-400 font-bold">{r.heatRejection.radiatorHeatRejection.toFixed(1)} kW</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Core Width</span>
                <span className="text-slate-200">{state.radiator.coreWidth} mm</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Core Height</span>
                <span className="text-slate-200">{state.radiator.coreHeight} mm</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Core Thickness</span>
                <span className="text-slate-200">{state.radiator.coreThickness} mm</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Coolant Flow</span>
                <span className="text-slate-200">{r.coolantFlow.volumetricFlow.toFixed(1)} L/min</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Coolant ΔT</span>
                <span className="text-slate-200">{Math.abs(state.coolant.outletTemp - state.coolant.inletTemp)} °C</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Required Airflow</span>
                <span className="text-slate-200">{r.airSide.airVolumetricFlow.toFixed(0)} m³/h</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Air Velocity</span>
                <span className="text-slate-200">{r.airSide.airVelocity.toFixed(1)} m/s</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Fan Diameter</span>
                <span className="text-slate-200">{r.fan.fanDiameter} mm</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Fan Quantity</span>
                <span className="text-slate-200">{r.fan.recommendedQuantity}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Fan Speed</span>
                <span className="text-slate-200">{r.fan.fanRPM} RPM</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Fan Power</span>
                <span className="text-slate-200">{r.fan.motorPower.toFixed(2)} kW</span>
              </div>
              {state.cac.enabled && (
                <>
                  <div className="flex justify-between py-1 border-b border-slate-700/30">
                    <span className="text-slate-400">CAC Heat Rejection</span>
                    <span className="text-slate-200">{r.cac.heatRejection.toFixed(1)} kW</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-700/30">
                    <span className="text-slate-400">CAC Effectiveness</span>
                    <span className="text-slate-200">{(r.cac.effectiveness * 100).toFixed(0)} %</span>
                  </div>
                </>
              )}
              <div className="flex justify-between py-1 border-b border-slate-700/30">
                <span className="text-slate-400">Thermal Margin</span>
                <span className={`font-bold ${r.thermalMargin.margin >= 10 ? 'text-emerald-400' : r.thermalMargin.margin >= 0 ? 'text-amber-400' : 'text-red-400'}`}>
                  {r.thermalMargin.margin.toFixed(1)} %
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Design Status</span>
                <StatusBadge status={r.designStatus} />
              </div>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}
