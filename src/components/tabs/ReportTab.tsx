// ═══════════════════════════════════════════════════════════════
// Tab ⑩ — Report Generation
// ═══════════════════════════════════════════════════════════════

import { useState } from 'react';
import { useCalculator } from '../../context/CalculatorContext';
import { GlassCard, SectionHeader } from '../common/InputField';
import { FileText, Download, Save, Upload, Trash2 } from 'lucide-react';
import { generateReport } from '../../utils/reportGenerator';

export function ReportTab() {
  const { state, dispatch } = useCalculator();
  const r = state.results;
  const [modelName, setModelName] = useState('');
  const [projectInfo, setProjectInfo] = useState({
    projectName: 'Cooling Module Design',
    projectNumber: 'CMD-001',
    engineer: '',
    date: new Date().toISOString().split('T')[0],
    revision: '1.0',
  });

  const handleGenerateReport = () => {
    if (!r) {
      alert('Please run calculation first.');
      return;
    }
    generateReport(state, r, projectInfo);
  };

  const handleExportJSON = () => {
    const data = {
      vehicle: state.vehicle,
      engine: state.engine,
      environment: state.environment,
      coolant: state.coolant,
      radiator: state.radiator,
      cac: state.cac,
      fan: state.fan,
      auxiliary: state.auxiliary,
      designCases: state.designCases,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cooling_module_${projectInfo.projectNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.vehicle) dispatch({ type: 'SET_VEHICLE', payload: data.vehicle });
        if (data.engine) dispatch({ type: 'SET_ENGINE', payload: data.engine });
        if (data.environment) dispatch({ type: 'SET_ENVIRONMENT', payload: data.environment });
        if (data.coolant) dispatch({ type: 'SET_COOLANT', payload: data.coolant });
        if (data.radiator) dispatch({ type: 'SET_RADIATOR', payload: data.radiator });
        if (data.cac) dispatch({ type: 'SET_CAC', payload: data.cac });
        if (data.fan) dispatch({ type: 'SET_FAN', payload: data.fan });
        if (data.auxiliary) dispatch({ type: 'SET_AUXILIARY', payload: data.auxiliary });
      } catch {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <FileText className="text-indigo-400" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Report & Data Management</h2>
          <p className="text-xs text-slate-500">Generate engineering reports and manage vehicle models</p>
        </div>
      </div>

      {/* Project Information */}
      <GlassCard>
        <SectionHeader title="Project Information" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Project Name</label>
            <input value={projectInfo.projectName} onChange={(e) => setProjectInfo({...projectInfo, projectName: e.target.value})}
              className="w-full bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Project Number</label>
            <input value={projectInfo.projectNumber} onChange={(e) => setProjectInfo({...projectInfo, projectNumber: e.target.value})}
              className="w-full bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Engineer</label>
            <input value={projectInfo.engineer} onChange={(e) => setProjectInfo({...projectInfo, engineer: e.target.value})}
              className="w-full bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Date</label>
            <input type="date" value={projectInfo.date} onChange={(e) => setProjectInfo({...projectInfo, date: e.target.value})}
              className="w-full bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Revision</label>
            <input value={projectInfo.revision} onChange={(e) => setProjectInfo({...projectInfo, revision: e.target.value})}
              className="w-full bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none" />
          </div>
        </div>
      </GlassCard>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button onClick={handleGenerateReport}
          className="flex items-center justify-center gap-2 px-5 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:scale-[1.02]">
          <Download size={18} />
          Generate Engineering Report
        </button>
        <button onClick={handleExportJSON}
          className="flex items-center justify-center gap-2 px-5 py-4 bg-slate-700/50 hover:bg-slate-700/70 text-slate-300 font-medium rounded-xl border border-slate-600/30 transition-all">
          <Download size={18} />
          Export JSON Data
        </button>
        <label className="flex items-center justify-center gap-2 px-5 py-4 bg-slate-700/50 hover:bg-slate-700/70 text-slate-300 font-medium rounded-xl border border-slate-600/30 transition-all cursor-pointer">
          <Upload size={18} />
          Import JSON Data
          <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
        </label>
      </div>

      {/* Standards & Assumptions */}
      <GlassCard>
        <SectionHeader title="Standards & Assumptions" subtitle="Calculation basis and reference framework" />
        <div className="text-xs text-slate-400 space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-slate-300 font-medium mb-1">Calculation Method</div>
              <p>Level 1 — Preliminary Design using empirical correlations</p>
              <p>LMTD method for heat exchanger sizing</p>
              <p>Empirical K_rad factors for heat rejection estimation</p>
            </div>
            <div>
              <div className="text-slate-300 font-medium mb-1">Fluid Properties</div>
              <p>Coolant properties at mean operating temperature (~90°C)</p>
              <p>Air properties using ideal gas law with altitude correction</p>
            </div>
            <div>
              <div className="text-slate-300 font-medium mb-1">Safety Factors</div>
              <p>Recommended thermal margin ≥ 15%</p>
              <p>Air-side approach: 65% of max ΔT</p>
            </div>
            <div>
              <div className="text-slate-300 font-medium mb-1">Design Assumptions</div>
              <p>Counter-flow heat exchanger approximation</p>
              <p>Ram-air capture efficiency: 50%</p>
              <p>Stacked HX serial air path model</p>
            </div>
          </div>
        </div>
        <div className="mt-4 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          ⚠ PRELIMINARY CALCULATION — NOT A SUBSTITUTE FOR ENGINE/VEHICLE THERMAL VALIDATION
        </div>
      </GlassCard>

      {/* Vehicle Database */}
      <GlassCard>
        <SectionHeader title="Vehicle Database" subtitle="Save and load truck model configurations" />
        <div className="flex items-center gap-2 mb-4">
          <input value={modelName} onChange={(e) => setModelName(e.target.value)} placeholder="Model name..."
            className="flex-1 bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-cyan-500/50 focus:outline-none" />
          <button onClick={() => { if (modelName.trim()) { dispatch({ type: 'SAVE_MODEL', payload: { name: modelName } }); setModelName(''); } }}
            className="flex items-center gap-1 px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-lg text-sm font-medium transition-colors">
            <Save size={14} /> Save Current
          </button>
        </div>

        {state.savedModels.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">No saved models yet.</p>
        ) : (
          <div className="space-y-2">
            {state.savedModels.map((model) => (
              <div key={model.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-700/20 border border-slate-700/20">
                <div>
                  <div className="text-sm text-slate-200 font-medium">{model.name}</div>
                  <div className="text-xs text-slate-500">
                    {model.engine.engineType} {model.engine.maxPower} kW | GVW {model.vehicle.gvw.toLocaleString()} kg | Saved {new Date(model.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => dispatch({ type: 'LOAD_MODEL', payload: model })}
                    className="px-3 py-1.5 text-xs text-cyan-400 hover:bg-cyan-600/20 rounded-lg transition-colors">
                    Load
                  </button>
                  <button onClick={() => dispatch({ type: 'DELETE_MODEL', payload: model.id })}
                    className="text-slate-500 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
