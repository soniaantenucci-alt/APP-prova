import React from 'react';
import {
  Compass,
  Grid3X3,
  Magnet,
  Minus,
  Plus,
  Crosshair,
} from 'lucide-react';
import {
  ANGLE_PRESETS,
  classifyAngle,
} from '../data/angles';
import { ProtractorState } from './GeometryCanvas';

interface ControlDeckProps {
  baseAngle: number;
  amplitude: number;
  snapStep: number;
  showGrid: boolean;
  protractor: ProtractorState;
  onChangeAmplitude: (nextAmp: number) => void;
  onToggleSnap: () => void;
  onToggleGrid: () => void;
  onChangeProtractor: (next: ProtractorState) => void;
  onAlignProtractor: () => void;
}

const AngleMiniGlyph: React.FC<{ degrees: number; color: string }> = ({ degrees, color }) => {
  const clamped = Math.max(0, Math.min(360, degrees));
  const rad = (clamped * Math.PI) / 180;
  const cx = 18;
  const cy = 22;
  const r = 13;
  const ex = cx + r * Math.cos(rad);
  const ey = cy - r * Math.sin(rad);

  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true" className="shrink-0">
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      {Math.round(clamped) === 90 ? (
        <path
          d={`M ${cx + 7} ${cy} L ${cx + 7} ${cy - 7} L ${cx} ${cy - 7}`}
          fill="none"
          stroke={color}
          strokeWidth="1.8"
        />
      ) : clamped > 0 && clamped < 360 ? (
        <path
          d={`M ${cx + 7} ${cy} A 7 7 0 ${clamped > 180 ? 1 : 0} 0 ${cx + 7 * Math.cos(rad)} ${cy - 7 * Math.sin(rad)}`}
          fill="none"
          stroke={color}
          strokeWidth="1.8"
        />
      ) : clamped >= 360 ? (
        <circle cx={cx} cy={cy} r="7" fill="none" stroke={color} strokeWidth="1.8" />
      ) : null}
      <circle cx={cx} cy={cy} r="2.2" fill="#0F172A" />
    </svg>
  );
};

export const ControlDeck: React.FC<ControlDeckProps> = ({
  amplitude,
  snapStep,
  showGrid,
  protractor,
  onChangeAmplitude,
  onToggleSnap,
  onToggleGrid,
  onChangeProtractor,
  onAlignProtractor,
}) => {
  const rounded = Math.round(amplitude);
  const info = classifyAngle(rounded);

  const handleNumericInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (Number.isNaN(val)) return;
    onChangeAmplitude(Math.max(0, Math.min(360, Math.round(val))));
  };

  const adjustBy = (delta: number) => {
    onChangeAmplitude(Math.max(0, Math.min(360, rounded + delta)));
  };

  // Complementary, supplementary, explementary calculations
  const complementary = rounded <= 90 ? 90 - rounded : null;
  const supplementary = rounded <= 180 ? 180 - rounded : null;
  const explementary = 360 - rounded;

  return (
    <div className="flex flex-col gap-5">
      {/* Live Readout & Classification */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>Misura in tempo reale</span>
          <span>
            {info.convexity} · {info.rangeLabel}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <AngleMiniGlyph degrees={rounded} color={info.color} />
            <div className="min-w-0">
              <h2 className={`font-display text-xl font-bold truncate ${info.textClass}`}>
                {info.title}
              </h2>
              <p className="text-xs text-slate-500">{info.shortRule}</p>
            </div>
          </div>

          <div
            className="font-mono text-4xl font-semibold tabular-nums text-slate-900 shrink-0"
            aria-live="polite"
          >
            {rounded}°
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-700 leading-relaxed">
          <p>{info.description}</p>
          <p className="text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Nella vita reale:</span>{' '}
            {info.realLifeExample}
          </p>
        </div>

        {/* Geometric Relationships */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
          {complementary !== null && (
            <>
              <span>
                Complementare: <strong className="font-mono text-slate-900">{complementary}°</strong>
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          {supplementary !== null && (
            <>
              <span>
                Supplementare: <strong className="font-mono text-slate-900">{supplementary}°</strong>
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>
            Esplementare: <strong className="font-mono text-slate-900">{explementary}°</strong>
          </span>
        </div>
      </section>

      {/* Direct Modification Controls */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="amplitude-slider"
              className="text-sm font-semibold text-slate-900"
            >
              Modifica ampiezza: <span className="font-mono tabular-nums text-sky-700">{rounded}°</span>
            </label>
            <div className="flex items-center gap-1.5">
              <label htmlFor="amplitude-number" className="sr-only">
                Inserisci ampiezza in gradi
              </label>
              <input
                id="amplitude-number"
                type="number"
                min={0}
                max={360}
                value={rounded}
                onChange={handleNumericInput}
                className="w-20 min-h-[40px] px-2.5 py-1.5 text-right font-mono text-sm font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              />
              <span className="text-sm font-mono font-semibold text-slate-600">°</span>
            </div>
          </div>

          <input
            id="amplitude-slider"
            type="range"
            min={0}
            max={360}
            step={1}
            value={rounded}
            onChange={(e) => onChangeAmplitude(Number(e.target.value))}
            className="w-full angle-slider my-2"
          />

          <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-500 px-0.5">
            <span>0°</span>
            <span>90°</span>
            <span>180°</span>
            <span>270°</span>
            <span>360°</span>
          </div>
        </div>

        {/* Fine step buttons */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => adjustBy(-5)}
            className="min-h-[40px] px-2 py-2 inline-flex items-center justify-center gap-1 text-xs font-semibold font-mono tabular-nums text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            5°
          </button>
          <button
            type="button"
            onClick={() => adjustBy(-1)}
            className="min-h-[40px] px-2 py-2 inline-flex items-center justify-center gap-1 text-xs font-semibold font-mono tabular-nums text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            1°
          </button>
          <button
            type="button"
            onClick={() => adjustBy(1)}
            className="min-h-[40px] px-2 py-2 inline-flex items-center justify-center gap-1 text-xs font-semibold font-mono tabular-nums text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            1°
          </button>
          <button
            type="button"
            onClick={() => adjustBy(5)}
            className="min-h-[40px] px-2 py-2 inline-flex items-center justify-center gap-1 text-xs font-semibold font-mono tabular-nums text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            5°
          </button>
        </div>

        {/* Notable angle presets */}
        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-2.5">
            Angoli principali
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2">
            {ANGLE_PRESETS.map((preset) => {
              const isSelected = rounded === preset.degrees;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChangeAmplitude(preset.degrees)}
                  className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors flex items-center justify-between gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <span>{preset.label}</span>
                  <span className={`font-mono tabular-nums ${isSelected ? 'text-sky-100' : 'text-slate-500'}`}>
                    {preset.degrees}°
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Protractor & Canvas Tools */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
        <p className="text-xs font-semibold text-slate-700">
          Strumenti di misura e lavagna
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onChangeProtractor({ ...protractor, visible: !protractor.visible })
            }
            className={`min-h-[42px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              protractor.visible
                ? 'bg-sky-50 text-sky-800 border-sky-300'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{protractor.visible ? 'Nascondi goniometro' : 'Mostra goniometro'}</span>
          </button>

          <button
            type="button"
            onClick={onAlignProtractor}
            disabled={!protractor.visible}
            className="min-h-[42px] px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Crosshair className="w-4 h-4 shrink-0 text-sky-600" aria-hidden="true" />
            <span>Allinea al vertice</span>
          </button>
        </div>

        {protractor.visible && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-600">Tipo goniometro</span>
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => onChangeProtractor({ ...protractor, fullCircle: false })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  !protractor.fullCircle
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                180°
              </button>
              <button
                type="button"
                onClick={() => onChangeProtractor({ ...protractor, fullCircle: true })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  protractor.fullCircle
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                360°
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleSnap}
            className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              snapStep === 5
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Magnet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Scatti: {snapStep === 5 ? '5°' : '1°'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleGrid}
            className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              showGrid
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Griglia: {showGrid ? 'Sì' : 'No'}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
