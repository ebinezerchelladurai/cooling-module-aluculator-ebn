// ═══════════════════════════════════════════════════════════════
// App.tsx — Main Application Shell
// ═══════════════════════════════════════════════════════════════

import { CalculatorProvider, useCalculator } from './context/CalculatorContext';
import { TABS } from './constants/defaults';
import { VehicleTab } from './components/tabs/VehicleTab';
import { EngineTab } from './components/tabs/EngineTab';
import { EnvironmentTab } from './components/tabs/EnvironmentTab';
import { CoolantTab } from './components/tabs/CoolantTab';
import { RadiatorTab } from './components/tabs/RadiatorTab';
import { CACTab } from './components/tabs/CACTab';
import { FanTab } from './components/tabs/FanTab';
import { AuxiliaryTab } from './components/tabs/AuxiliaryTab';
import { ResultsTab } from './components/tabs/ResultsTab';
import { ReportTab } from './components/tabs/ReportTab';
import { ValidationTab } from './components/tabs/ValidationTab';
import { OptimizationTab } from './components/tabs/OptimizationTab';
import { Calculator, RotateCcw } from 'lucide-react';

function AppContent() {
  const { state, dispatch } = useCalculator();
  const tab = state.activeTab;

  const renderTab = () => {
    switch (tab) {
      case 0: return <VehicleTab />;
      case 1: return <EngineTab />;
      case 2: return <EnvironmentTab />;
      case 3: return <CoolantTab />;
      case 4: return <RadiatorTab />;
      case 5: return <CACTab />;
      case 6: return <FanTab />;
      case 7: return <AuxiliaryTab />;
      case 8: return <ResultsTab />;
      case 9: return <ReportTab />;
      case 10: return <ValidationTab />;
      case 11: return <OptimizationTab />;
      default: return <VehicleTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* ── Header ───────────────────────────────────── */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-slate-700/40">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20">
              <Calculator className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                TRUCK COOLING MODULE DESIGN CALCULATOR
              </h1>
              <p className="text-[10px] text-amber-400/80 font-medium tracking-wider uppercase">
                Preliminary Calculation — Not a Substitute for Engine/Vehicle Thermal Validation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch({ type: 'CALCULATE' })}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-semibold rounded-lg shadow-lg shadow-cyan-500/15 transition-all duration-300 hover:shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Calculator size={14} />
              Calculate
            </button>
            <button
              onClick={() => dispatch({ type: 'RESET' })}
              className="flex items-center gap-1.5 px-3 py-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg text-sm transition-colors"
              title="Reset to defaults"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* ── Tab Navigation ─────────────────────────── */}
        <div className="max-w-[1600px] mx-auto px-4 pb-0">
          <nav className="flex gap-0.5 overflow-x-auto scrollbar-hide">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => dispatch({ type: 'SET_TAB', payload: t.id })}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition-all duration-200 whitespace-nowrap border-b-2 
                  ${tab === t.id
                    ? 'bg-slate-800/60 text-cyan-400 border-cyan-500 shadow-[inset_0_1px_0_rgba(6,182,212,0.1)]'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30 border-transparent'
                  }`}
              >
                <span className={`text-[10px] ${tab === t.id ? 'text-cyan-500' : 'text-slate-600'}`}>{t.icon}</span>
                <span className="hidden sm:inline">{t.label}</span>
                <span className="sm:hidden">{t.shortLabel}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────── */}
      <main className="max-w-[1600px] mx-auto px-4 py-6">
        {renderTab()}
      </main>

      {/* ── Footer ───────────────────────────────────── */}
      <footer className="border-t border-slate-800/50 py-4 mt-8">
        <div className="max-w-[1600px] mx-auto px-4 flex items-center justify-between text-xs text-slate-600">
          <span>Truck Cooling Module Design Calculator — Level 1 Preliminary Design Tool</span>
          <span>v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <CalculatorProvider>
      <AppContent />
    </CalculatorProvider>
  );
}

export default App;
