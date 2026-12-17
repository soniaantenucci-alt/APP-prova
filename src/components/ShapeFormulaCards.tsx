import React, { useState } from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import {
  LiveShapeDimensions,
  ShapeKind,
  buildShapeFormulaCards,
} from '../data/shapes';

interface ShapeFormulaCardsProps {
  activeShape: ShapeKind;
  dimensions: LiveShapeDimensions;
  onSelectShape: (shape: Exclude<ShapeKind, 'libero'>) => void;
}

type FormulaMetricTab = 'area' | 'perimetro' | 'entrambi';

const ShapeThumbSvg: React.FC<{ id: Exclude<ShapeKind, 'libero'> }> = ({ id }) => {
  switch (id) {
    case 'quadrato':
      return (
        <svg width="72" height="58" viewBox="0 0 72 58" aria-hidden="true" className="shrink-0">
          <rect x="18" y="10" width="34" height="34" fill="rgba(2, 132, 199, 0.14)" stroke="#EA580C" strokeWidth="2.2" />
          <text x="35" y="54" textAnchor="middle" className="font-mono text-[9px] font-semibold fill-slate-700">l</text>
        </svg>
      );
    case 'rettangolo':
      return (
        <svg width="72" height="58" viewBox="0 0 72 58" aria-hidden="true" className="shrink-0">
          <rect x="10" y="12" width="50" height="30" fill="rgba(2, 132, 199, 0.14)" stroke="#EA580C" strokeWidth="2.2" />
          <text x="35" y="53" textAnchor="middle" className="font-mono text-[9px] font-semibold fill-slate-700">b</text>
          <text x="65" y="30" textAnchor="start" className="font-mono text-[9px] font-semibold fill-slate-700">h</text>
        </svg>
      );
    case 'triangolo':
      return (
        <svg width="72" height="58" viewBox="0 0 72 58" aria-hidden="true" className="shrink-0">
          <polygon points="10,44 62,44 38,10" fill="rgba(2, 132, 199, 0.14)" stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="38" y1="10" x2="38" y2="44" stroke="#059669" strokeWidth="1.6" strokeDasharray="3 2" />
          <text x="42" y="30" className="font-mono text-[9px] font-semibold fill-emerald-700">h</text>
          <text x="36" y="54" textAnchor="middle" className="font-mono text-[9px] font-semibold fill-slate-700">b</text>
        </svg>
      );
    case 'parallelogramma':
      return (
        <svg width="72" height="58" viewBox="0 0 72 58" aria-hidden="true" className="shrink-0">
          <polygon points="10,44 50,44 62,12 22,12" fill="rgba(2, 132, 199, 0.14)" stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="22" y1="12" x2="22" y2="44" stroke="#059669" strokeWidth="1.6" strokeDasharray="3 2" />
          <text x="26" y="30" className="font-mono text-[9px] font-semibold fill-emerald-700">h</text>
          <text x="30" y="54" textAnchor="middle" className="font-mono text-[9px] font-semibold fill-slate-700">b</text>
        </svg>
      );
    case 'rombo':
      return (
        <svg width="72" height="58" viewBox="0 0 72 58" aria-hidden="true" className="shrink-0">
          <polygon points="36,6 64,28 36,50 8,28" fill="rgba(2, 132, 199, 0.14)" stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="8" y1="28" x2="64" y2="28" stroke="#059669" strokeWidth="1.4" strokeDasharray="3 2" />
          <line x1="36" y1="6" x2="36" y2="50" stroke="#4F46E5" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="50" y="24" className="font-mono text-[9px] font-semibold fill-emerald-700">D</text>
          <text x="40" y="18" className="font-mono text-[9px] font-semibold fill-indigo-700">d</text>
        </svg>
      );
    case 'trapezio':
      return (
        <svg width="72" height="58" viewBox="0 0 72 58" aria-hidden="true" className="shrink-0">
          <polygon points="10,44 62,44 50,12 22,12" fill="rgba(2, 132, 199, 0.14)" stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="22" y1="12" x2="22" y2="44" stroke="#059669" strokeWidth="1.6" strokeDasharray="3 2" />
          <text x="36" y="9" textAnchor="middle" className="font-mono text-[9px] font-semibold fill-slate-700">b</text>
          <text x="36" y="54" textAnchor="middle" className="font-mono text-[9px] font-semibold fill-slate-700">B</text>
          <text x="26" y="30" className="font-mono text-[9px] font-semibold fill-emerald-700">h</text>
        </svg>
      );
  }
};

export const ShapeFormulaCards: React.FC<ShapeFormulaCardsProps> = ({
  activeShape,
  dimensions,
  onSelectShape,
}) => {
  const cards = buildShapeFormulaCards(dimensions);

  const [cardMetric, setCardMetric] = useState<Record<string, FormulaMetricTab>>({});
  const [revealedStep, setRevealedStep] = useState<Record<string, number>>({});

  const getMetric = (id: string): FormulaMetricTab => cardMetric[id] ?? 'area';
  const getStep = (id: string): number => revealedStep[id] ?? 3; // 1, 2, or 3 (3 = all shown)

  const handleLoadShape = (id: Exclude<ShapeKind, 'libero'>) => {
    onSelectShape(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="pt-4 border-t border-slate-200 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 text-balance">
            Schede interattive: formule passo-passo
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Scegli tra Area, Perimetro o Entrambi, segui i 3 passaggi uno alla volta e usa i numeri in diretta della lavagna.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const isCurrent = activeShape === card.id;
          const metric = getMetric(card.id);
          const stepLimit = getStep(card.id);

          return (
            <article
              key={card.id}
              className={`bg-white rounded-2xl p-5 shadow-xs border transition-colors flex flex-col justify-between gap-4 ${
                isCurrent
                  ? 'border-sky-400 ring-1 ring-sky-200'
                  : 'border-slate-200'
              }`}
            >
              <div className="space-y-4">
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {isCurrent ? 'In diretta sulla lavagna' : 'Dati esempio'} · {card.dimensionsSummary}
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {card.name}
                    </h3>
                    <p className="text-xs text-slate-600">{card.properties}</p>
                  </div>
                  <ShapeThumbSvg id={card.id} />
                </div>

                {/* Area / Perimetro / Entrambi segmented switcher + Step selector */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() =>
                        setCardMetric((prev) => ({ ...prev, [card.id]: 'area' }))
                      }
                      className={`px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        metric === 'area'
                          ? 'bg-white text-sky-800 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Area
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCardMetric((prev) => ({ ...prev, [card.id]: 'perimetro' }))
                      }
                      className={`px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        metric === 'perimetro'
                          ? 'bg-white text-orange-800 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Perimetro
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCardMetric((prev) => ({ ...prev, [card.id]: 'entrambi' }))
                      }
                      className={`px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        metric === 'entrambi'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Entrambi
                    </button>
                  </div>

                  {/* Step reveal selector */}
                  <div
                    className="inline-flex items-center gap-1"
                    aria-label={`Passi mostrati per ${card.name}`}
                  >
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() =>
                          setRevealedStep((prev) => ({ ...prev, [card.id]: n }))
                        }
                        title={`Mostra fino al passo ${n}`}
                        className={`w-7 h-7 rounded-md font-mono text-xs font-semibold transition-colors ${
                          stepLimit === n
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step-by-step Walkthrough */}
                <div className="space-y-4 pt-1">
                  {(metric === 'area' || metric === 'entrambi') && (
                    <div className="space-y-2">
                      {metric === 'entrambi' && (
                        <p className="text-xs font-semibold text-sky-800">
                          Area (A · superficie interna)
                        </p>
                      )}
                      <ol className="space-y-2">
                        {card.areaSteps.map((step) => {
                          if (step.stepNumber > stepLimit) return null;
                          const isFinal = step.stepNumber === 3;
                          return (
                            <li
                              key={`area-${step.stepNumber}`}
                              className={`rounded-xl px-3.5 py-2.5 space-y-1 ${
                                isFinal ? 'bg-sky-50/80' : 'bg-slate-50'
                              }`}
                            >
                              <div className="text-xs font-semibold text-slate-700">
                                {step.stepNumber}. {step.title}
                              </div>
                              <p
                                className={`font-mono text-sm font-semibold tabular-nums ${
                                  isFinal ? 'text-sky-800' : 'text-slate-900'
                                }`}
                              >
                                {step.expression}
                              </p>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {step.note}
                              </p>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}

                  {(metric === 'perimetro' || metric === 'entrambi') && (
                    <div className="space-y-2">
                      {metric === 'entrambi' && (
                        <p className="text-xs font-semibold text-orange-800 pt-1 border-t border-slate-100">
                          Perimetro (2p · contorno esterno)
                        </p>
                      )}
                      <ol className="space-y-2">
                        {card.perimeterSteps.map((step) => {
                          if (step.stepNumber > stepLimit) return null;
                          const isFinal = step.stepNumber === 3;
                          return (
                            <li
                              key={`perim-${step.stepNumber}`}
                              className={`rounded-xl px-3.5 py-2.5 space-y-1 ${
                                isFinal ? 'bg-orange-50/80' : 'bg-slate-50'
                              }`}
                            >
                              <div className="text-xs font-semibold text-slate-700">
                                {step.stepNumber}. {step.title}
                              </div>
                              <p
                                className={`font-mono text-sm font-semibold tabular-nums ${
                                  isFinal ? 'text-orange-800' : 'text-slate-900'
                                }`}
                              >
                                {step.expression}
                              </p>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {step.note}
                              </p>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {stepLimit < 3 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedStep((prev) => ({
                        ...prev,
                        [card.id]: Math.min(3, stepLimit + 1),
                      }))
                    }
                    className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>Passo successivo</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedStep((prev) => ({ ...prev, [card.id]: 1 }))
                    }
                    className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Ripeti passo 1 → 3
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleLoadShape(card.id)}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-800 hover:text-sky-700 inline-flex items-center gap-1 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  <span>{isCurrent ? 'Sulla lavagna' : 'Usa sulla lavagna'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
