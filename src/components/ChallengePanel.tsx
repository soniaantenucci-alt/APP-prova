import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RefreshCw, Compass, Hammer } from 'lucide-react';
import { AngleChallenge, ChallengeType, classifyAngle } from '../data/angles';

interface ChallengePanelProps {
  challenge: AngleChallenge;
  currentAmplitude: number;
  solvedCount: number;
  streak: number;
  onCheckBuild: () => void;
  onSubmitMeasure: (guessDegrees: number) => void;
  onNextChallenge: (type?: ChallengeType) => void;
  feedback: {
    status: 'idle' | 'success' | 'retry';
    message: string;
  };
}

export const ChallengePanel: React.FC<ChallengePanelProps> = ({
  challenge,
  currentAmplitude,
  solvedCount,
  streak,
  onCheckBuild,
  onSubmitMeasure,
  onNextChallenge,
  feedback,
}) => {
  const [measureInput, setMeasureInput] = useState<string>('');
  const [showHint, setShowHint] = useState(false);

  const handleMeasureForm = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(measureInput);
    if (Number.isNaN(val)) return;
    onSubmitMeasure(val);
  };

  const handleSwitchType = (type: ChallengeType) => {
    setMeasureInput('');
    setShowHint(false);
    onNextChallenge(type);
  };

  const handleNext = () => {
    setMeasureInput('');
    setShowHint(false);
    onNextChallenge();
  };

  const currentInfo = classifyAngle(currentAmplitude);

  return (
    <div className="flex flex-col gap-5">
      {/* Challenge Type Switcher & Progress */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
          <span>Allenamento</span>
          <span className="font-mono tabular-nums">
            Completate: <strong className="text-slate-900">{solvedCount}</strong> · Serie:{' '}
            <strong className="text-slate-900">{streak}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => handleSwitchType('build')}
            className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-md inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              challenge.type === 'build'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Costruisci</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchType('measure')}
            className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-md inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              challenge.type === 'measure'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Misura</span>
          </button>
        </div>

        <div className="pt-2 space-y-2">
          <h2 className="font-display text-xl font-bold text-slate-900 text-balance">
            {challenge.prompt}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {challenge.type === 'build'
              ? 'Trascina la semiretta arancione b sulla lavagna fino a raggiungere l’ampiezza richiesta, poi verifica.'
              : 'Sposta il goniometro sul vertice O, allinea lo 0° con la semiretta a e leggi la misura su b.'}
          </p>
        </div>

        {challenge.type === 'build' ? (
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
              <span className="text-slate-600">Ampiezza attuale sulla lavagna:</span>
              <span className="font-mono text-lg font-semibold tabular-nums text-slate-900">
                {Math.round(currentAmplitude)}° ({currentInfo.title.replace('Angolo ', '')})
              </span>
            </div>

            <button
              type="button"
              onClick={onCheckBuild}
              className="w-full min-h-[44px] px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Verifica la mia risposta</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleMeasureForm} className="pt-2 space-y-3">
            <label
              htmlFor="measure-guess"
              className="block text-xs font-semibold text-slate-700"
            >
              Quanti gradi misura questo angolo? (margine ±3°)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="measure-guess"
                type="number"
                min={0}
                max={360}
                placeholder="Es. 55"
                value={measureInput}
                onChange={(e) => setMeasureInput(e.target.value)}
                className="flex-1 min-h-[44px] px-3.5 py-2 font-mono text-base font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              />
              <span className="font-mono text-lg font-semibold text-slate-600">°</span>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
              >
                Controlla
              </button>
            </div>
          </form>
        )}

        {/* Feedback Box */}
        {feedback.status !== 'idle' && (
          <div
            role="status"
            className={`p-3.5 rounded-xl border text-sm font-medium leading-relaxed ${
              feedback.status === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>{showHint ? 'Nascondi aiuto' : 'Serve un aiuto?'}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Prossima sfida</span>
          </button>
        </div>

        {showHint && (
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
            {challenge.hint}
          </p>
        )}
      </section>
    </div>
  );
};
