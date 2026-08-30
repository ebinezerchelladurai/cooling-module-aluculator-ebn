// ═══════════════════════════════════════════════════════════════
// Calculator Context — Global State Management
// ═══════════════════════════════════════════════════════════════

import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { CalculatorState, VehicleInputs, EngineInputs, EnvironmentInputs, CoolantInputs, RadiatorInputs, CACInputs, FanInputs, AuxiliaryInputs, DesignCase, SavedVehicleModel } from '../types';
import { DEFAULT_VEHICLE, DEFAULT_ENGINE, DEFAULT_ENVIRONMENT, DEFAULT_COOLANT, DEFAULT_RADIATOR, DEFAULT_CAC, DEFAULT_FAN, DEFAULT_AUXILIARY, DEFAULT_DESIGN_CASES } from '../constants/defaults';
import { runCalculation } from '../calculations/engine';
import { runOptimization } from '../calculations/optimization';

// ── Initial State ───────────────────────────────────────────
const initialState: CalculatorState = {
  vehicle: DEFAULT_VEHICLE,
  engine: DEFAULT_ENGINE,
  environment: DEFAULT_ENVIRONMENT,
  coolant: DEFAULT_COOLANT,
  radiator: DEFAULT_RADIATOR,
  cac: DEFAULT_CAC,
  fan: DEFAULT_FAN,
  auxiliary: DEFAULT_AUXILIARY,
  designCases: DEFAULT_DESIGN_CASES,
  results: null,
  activeTab: 0,
  savedModels: [],
  designLevel: 'preliminary',
  isCalculating: false,
};

// ── Actions ─────────────────────────────────────────────────
type Action =
  | { type: 'SET_VEHICLE'; payload: Partial<VehicleInputs> }
  | { type: 'SET_ENGINE'; payload: Partial<EngineInputs> }
  | { type: 'SET_ENVIRONMENT'; payload: Partial<EnvironmentInputs> }
  | { type: 'SET_COOLANT'; payload: Partial<CoolantInputs> }
  | { type: 'SET_RADIATOR'; payload: Partial<RadiatorInputs> }
  | { type: 'SET_CAC'; payload: Partial<CACInputs> }
  | { type: 'SET_FAN'; payload: Partial<FanInputs> }
  | { type: 'SET_AUXILIARY'; payload: Partial<AuxiliaryInputs> }
  | { type: 'SET_TAB'; payload: number }
  | { type: 'CALCULATE' }
  | { type: 'OPTIMIZE' }
  | { type: 'RESET' }
  | { type: 'ADD_DESIGN_CASE'; payload: DesignCase }
  | { type: 'REMOVE_DESIGN_CASE'; payload: string }
  | { type: 'UPDATE_DESIGN_CASE'; payload: DesignCase }
  | { type: 'SAVE_MODEL'; payload: { name: string } }
  | { type: 'LOAD_MODEL'; payload: SavedVehicleModel }
  | { type: 'DELETE_MODEL'; payload: string }
  | { type: 'LOAD_SAVED_MODELS'; payload: SavedVehicleModel[] }
  | { type: 'SET_CALCULATING'; payload: boolean };

// ── Reducer ─────────────────────────────────────────────────
function reducer(state: CalculatorState, action: Action): CalculatorState {
  switch (action.type) {
    case 'SET_VEHICLE':
      return { ...state, vehicle: { ...state.vehicle, ...action.payload } };
    case 'SET_ENGINE':
      return { ...state, engine: { ...state.engine, ...action.payload } };
    case 'SET_ENVIRONMENT':
      return { ...state, environment: { ...state.environment, ...action.payload } };
    case 'SET_COOLANT':
      return { ...state, coolant: { ...state.coolant, ...action.payload } };
    case 'SET_RADIATOR':
      return { ...state, radiator: { ...state.radiator, ...action.payload } };
    case 'SET_CAC':
      return { ...state, cac: { ...state.cac, ...action.payload } };
    case 'SET_FAN':
      return { ...state, fan: { ...state.fan, ...action.payload } };
    case 'SET_AUXILIARY':
      return { ...state, auxiliary: { ...state.auxiliary, ...action.payload } };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'CALCULATE': {
      const results = runCalculation(state);
      return { ...state, results, isCalculating: false };
    }
    case 'OPTIMIZE': {
      const results = state.results ? { ...state.results } : runCalculation(state);
      results.configurations = runOptimization(state);
      return { ...state, results, isCalculating: false };
    }
    case 'RESET':
      return { ...initialState, savedModels: state.savedModels, activeTab: state.activeTab };
    case 'ADD_DESIGN_CASE':
      return { ...state, designCases: [...state.designCases, action.payload] };
    case 'REMOVE_DESIGN_CASE':
      return { ...state, designCases: state.designCases.filter(dc => dc.id !== action.payload) };
    case 'UPDATE_DESIGN_CASE':
      return {
        ...state,
        designCases: state.designCases.map(dc => dc.id === action.payload.id ? action.payload : dc),
      };
    case 'SAVE_MODEL': {
      const model: SavedVehicleModel = {
        id: Date.now().toString(),
        name: action.payload.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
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
      const models = [...state.savedModels, model];
      localStorage.setItem('cooling_calculator_models', JSON.stringify(models));
      return { ...state, savedModels: models };
    }
    case 'LOAD_MODEL': {
      const m = action.payload;
      return {
        ...state,
        vehicle: m.vehicle,
        engine: m.engine,
        environment: m.environment,
        coolant: m.coolant,
        radiator: m.radiator,
        cac: m.cac,
        fan: m.fan,
        auxiliary: m.auxiliary,
        designCases: m.designCases,
        results: null,
      };
    }
    case 'DELETE_MODEL': {
      const models = state.savedModels.filter(m => m.id !== action.payload);
      localStorage.setItem('cooling_calculator_models', JSON.stringify(models));
      return { ...state, savedModels: models };
    }
    case 'LOAD_SAVED_MODELS':
      return { ...state, savedModels: action.payload };
    case 'SET_CALCULATING':
      return { ...state, isCalculating: action.payload };
    default:
      return state;
  }
}

// ── Context ─────────────────────────────────────────────────
interface CalculatorContextType {
  state: CalculatorState;
  dispatch: React.Dispatch<Action>;
}

const CalculatorContext = createContext<CalculatorContextType | null>(null);

export function CalculatorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load saved models on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cooling_calculator_models');
      if (saved) {
        const models = JSON.parse(saved) as SavedVehicleModel[];
        dispatch({ type: 'LOAD_SAVED_MODELS', payload: models });
      }
    } catch {
      // ignore
    }

    // Restore previously auto-saved input state
    try {
      const savedState = localStorage.getItem('cooling_calculator_state');
      if (savedState) {
        const data = JSON.parse(savedState);
        if (data.vehicle) dispatch({ type: 'SET_VEHICLE', payload: data.vehicle });
        if (data.engine) dispatch({ type: 'SET_ENGINE', payload: data.engine });
        if (data.environment) dispatch({ type: 'SET_ENVIRONMENT', payload: data.environment });
        if (data.coolant) dispatch({ type: 'SET_COOLANT', payload: data.coolant });
        if (data.radiator) dispatch({ type: 'SET_RADIATOR', payload: data.radiator });
        if (data.cac) dispatch({ type: 'SET_CAC', payload: data.cac });
        if (data.fan) dispatch({ type: 'SET_FAN', payload: data.fan });
        if (data.auxiliary) dispatch({ type: 'SET_AUXILIARY', payload: data.auxiliary });
        if (data.designCases) {
          // Replace default cases with saved ones
          for (const dc of data.designCases) {
            dispatch({ type: 'ADD_DESIGN_CASE', payload: dc });
          }
        }
      }
    } catch {
      // ignore — use defaults
    }
  }, []);

  // Auto-save state
  useEffect(() => {
    try {
      localStorage.setItem('cooling_calculator_state', JSON.stringify({
        vehicle: state.vehicle,
        engine: state.engine,
        environment: state.environment,
        coolant: state.coolant,
        radiator: state.radiator,
        cac: state.cac,
        fan: state.fan,
        auxiliary: state.auxiliary,
        designCases: state.designCases,
      }));
    } catch {
      // ignore
    }
  }, [state.vehicle, state.engine, state.environment, state.coolant, state.radiator, state.cac, state.fan, state.auxiliary, state.designCases]);

  return (
    <CalculatorContext.Provider value={{ state, dispatch }}>
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator() {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used within CalculatorProvider');
  return ctx;
}
