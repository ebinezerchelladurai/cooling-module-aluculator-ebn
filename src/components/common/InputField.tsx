// ═══════════════════════════════════════════════════════════════
// InputField — Reusable engineering input with validation
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { Info, AlertTriangle } from 'lucide-react';

interface InputFieldProps {
  label: string;
  value: number | string;
  onChange: (value: number | string) => void;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  tooltip?: string;
  type?: 'number' | 'select' | 'text';
  options?: { value: string; label: string }[];
  disabled?: boolean;
  className?: string;
}

export function InputField({
  label, value, onChange, unit, min, max, step = 1,
  tooltip, type = 'number', options, disabled, className = ''
}: InputFieldProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const numValue = typeof value === 'number' ? value : parseFloat(value as string);
  const isOutOfRange = type === 'number' && !isNaN(numValue) && (
    (min !== undefined && numValue < min) ||
    (max !== undefined && numValue > max)
  );

  return (
    <div className={`group relative ${className}`}>
      <div className="flex items-center gap-1.5 mb-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          {label}
        </label>
        {tooltip && (
          <div className="relative">
            <Info
              size={13}
              className="text-slate-500 hover:text-cyan-400 cursor-help transition-colors"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            />
            {showTooltip && (
              <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2.5 bg-slate-800 border border-slate-600 rounded-lg shadow-xl text-xs text-slate-300 leading-relaxed">
                {tooltip}
                {min !== undefined && max !== undefined && (
                  <div className="mt-1 text-slate-500">Range: {min} – {max} {unit}</div>
                )}
                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-600" />
              </div>
            )}
          </div>
        )}
        {isOutOfRange && (
          <AlertTriangle size={13} className="text-amber-400" />
        )}
      </div>

      <div className="relative flex items-center">
        {type === 'select' && options ? (
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="w-full bg-slate-800/80 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 
                       focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 focus:outline-none
                       transition-all duration-200 appearance-none cursor-pointer
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {options.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => {
              const v = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
              onChange(v);
            }}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            className={`w-full bg-slate-800/80 border rounded-lg px-3 py-2 text-sm text-slate-200
                        focus:ring-1 focus:outline-none transition-all duration-200
                        disabled:opacity-50 disabled:cursor-not-allowed
                        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
                        ${isOutOfRange
                          ? 'border-amber-500/50 focus:border-amber-400 focus:ring-amber-500/20'
                          : 'border-slate-600/50 focus:border-cyan-500/50 focus:ring-cyan-500/20'
                        }`}
          />
        )}
        {unit && (
          <span className="absolute right-3 text-xs text-slate-500 pointer-events-none">
            {unit}
          </span>
        )}
      </div>

      {isOutOfRange && (
        <p className="mt-1 text-xs text-amber-400/80 flex items-center gap-1">
          <AlertTriangle size={10} />
          Input outside normal design range ({min}–{max} {unit}). Please verify.
        </p>
      )}
    </div>
  );
}

// ── Section Header ──────────────────────────────────────────
export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-base font-semibold text-slate-200 tracking-wide">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      <div className="h-px bg-gradient-to-r from-cyan-500/40 via-cyan-500/10 to-transparent mt-2" />
    </div>
  );
}

// ── Status Badge ────────────────────────────────────────────
export function StatusBadge({ status }: { status: 'pass' | 'warning' | 'fail' }) {
  const config = {
    pass: { emoji: '🟢', label: 'PASS', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' },
    warning: { emoji: '🟡', label: 'WARNING', bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' },
    fail: { emoji: '🔴', label: 'FAIL', bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400' },
  }[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.border} ${config.text} border`}>
      {config.emoji} {config.label}
    </span>
  );
}

// ── Result Card ─────────────────────────────────────────────
export function ResultCard({ label, value, unit, highlight }: {
  label: string; value: string | number; unit?: string; highlight?: boolean;
}) {
  return (
    <div className={`p-3 rounded-xl border transition-all duration-300
      ${highlight
        ? 'bg-cyan-500/5 border-cyan-500/20 shadow-lg shadow-cyan-500/5'
        : 'bg-slate-800/40 border-slate-700/30'
      }`}>
      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</div>
      <div className="flex items-baseline gap-1.5">
        <span className={`text-lg font-bold tabular-nums ${highlight ? 'text-cyan-400' : 'text-slate-200'}`}>
          {typeof value === 'number' ? value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2) : value}
        </span>
        {unit && <span className="text-xs text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}

// ── Glass Card ──────────────────────────────────────────────
export function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-slate-800/30 backdrop-blur-xl border border-slate-700/40 rounded-2xl p-5 shadow-xl ${className}`}>
      {children}
    </div>
  );
}
