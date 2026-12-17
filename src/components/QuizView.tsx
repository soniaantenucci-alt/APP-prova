import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  QUIZ_CATEGORIES,
  QuizCategory,
  QuizQuestion,
  buildQuizRound,
} from '../data/quiz';
import { classifyAngle, degToRad } from '../data/angles';

interface QuizViewProps {
  bestScore: number;
  onUpdateBestScore: (score: number) => void;
  onTryOnBoard: (degrees: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const QuizDiagram: React.FC<{
  degrees: number;
  secondDegrees?: number;
  revealed: boolean;
}> = ({ degrees, secondDegrees, revealed }) => {
  const cx = 130;
  const cy = 128;
  const r = 82;
  const info = classifyAngle(degrees);

  const pt = (deg: number, radius: number) => {
    const rad = degToRad(deg);
    return {
      x: cx + radius * Math.cos(rad),
      y: cy - radius * Math.sin(rad),
    };
  };

  const end1 = pt(degrees, r);
  const arcR = 40;
  const arc1 = pt(degrees, arcR);

  // Optional second angle (complementary / supplementary / explementary)
  const totalDeg = secondDegrees !== undefined ? degrees + secondDegrees : degrees;
  const end2 = pt(totalDeg, r);
  const arc2R = 52;
  const arc2Start = pt(degrees, arc2R);
  const arc2End = pt(totalDeg, arc2R);

  return (
    <svg
      viewBox="0 0 260 210"
      className="w-full max-w-[260px] h-auto mx-auto"
      aria-hidden="true"
    >
      {/* First angle sector */}
      {degrees > 0 && degrees < 360 && (
        <path
          d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${degrees > 180 ? 1 : 0} 0 ${arc1.x} ${arc1.y} Z`}
          fill={info.softFill}
        />
      )}
      {degrees === 360 && <circle cx={cx} cy={cy} r={arcR} fill={info.softFill} />}

      {/* Second angle sector if pair */}
      {secondDegrees !== undefined && (
        <path
          d={`M ${cx} ${cy} L ${arc2Start.x} ${arc2Start.y} A ${arc2R} ${arc2R} 0 ${secondDegrees > 180 ? 1 : 0} 0 ${arc2End.x} ${arc2End.y} Z`}
          fill="rgba(234, 88, 12, 0.14)"
        />
      )}

      {/* Arcs */}
      {degrees === 90 ? (
        <path
          d={`M ${cx + 18} ${cy} L ${cx + 18} ${cy - 18} L ${cx} ${cy - 18}`}
          fill="none"
          stroke={info.color}
          strokeWidth="2.2"
        />
      ) : degrees > 0 && degrees < 360 ? (
        <path
          d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${degrees > 180 ? 1 : 0} 0 ${arc1.x} ${arc1.y}`}
          fill="none"
          stroke={info.color}
          strokeWidth="2.4"
        />
      ) : degrees === 360 ? (
        <circle cx={cx} cy={cy} r={arcR} fill="none" stroke={info.color} strokeWidth="2.4" />
      ) : null}

      {secondDegrees !== undefined && (
        <path
          d={`M ${arc2Start.x} ${arc2Start.y} A ${arc2R} ${arc2R} 0 ${secondDegrees > 180 ? 1 : 0} 0 ${arc2End.x} ${arc2End.y}`}
          fill="none"
          stroke="#EA580C"
          strokeWidth="2.4"
          strokeDasharray="4 3"
        />
      )}

      {/* Rays */}
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={end1.x} y2={end1.y} stroke={info.color} strokeWidth="2.8" strokeLinecap="round" />
      {secondDegrees !== undefined && (
        <line x1={cx} y1={cy} x2={end2.x} y2={end2.y} stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
      )}

      {/* Vertex */}
      <circle cx={cx} cy={cy} r="4.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.4" />

      {/* Degree label shown only after answering so it doesn't spoil numeric questions */}
      {revealed && (
        <text
          x={cx}
          y={192}
          textAnchor="middle"
          className="font-mono text-xs font-semibold fill-slate-700"
        >
          {secondDegrees !== undefined
            ? `${degrees}° + ${secondDegrees}° = ${degrees + secondDegrees}°`
            : `${degrees}°`}
        </text>
      )}
    </svg>
  );
};

export const QuizView: React.FC<QuizViewProps> = ({
  bestScore,
  onUpdateBestScore,
  onTryOnBoard,
}) => {
  const [category, setCategory] = useState<QuizCategory>('tutti');
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    buildQuizRound('tutti', 8)
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);

  const currentQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = hasAnswered && selectedOption === currentQuestion.correctIndex;

  const startNewRound = (nextCat: QuizCategory = category) => {
    setCategory(nextCat);
    setQuestions(buildQuizRound(nextCat, 8));
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const handleChooseOption = (optionIdx: number) => {
    if (hasAnswered) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore > bestScore) {
        onUpdateBestScore(nextScore);
      }
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Category Filter */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Quiz a scelta multipla
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Rispondi alle domande teoriche sugli angoli: tipi, complementari, supplementari, esplementari e bisettrice.
          </p>
        </div>

        {/* Category segmented filter */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-xl self-start lg:self-auto"
          role="tablist"
          aria-label="Argomento del quiz"
        >
          {QUIZ_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => startNewRound(cat.id)}
                className={`px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {finished ? (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs max-w-2xl mx-auto text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-xs text-slate-500 font-medium">Quiz completato</p>
            <h2 className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {score} su {questions.length} risposte esatte
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {score === questions.length
                ? 'Punteggio perfetto! Conosci benissimo tutte le regole sugli angoli.'
                : score >= Math.ceil(questions.length * 0.7)
                  ? 'Ottimo lavoro! Sei già molto preparato sugli angoli.'
                  : 'Buon tentativo! Puoi riprovare il quiz oppure rivedere i tipi di angoli sulla lavagna.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startNewRound(category)}
              className="min-h-[44px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Ricomincia quiz</span>
            </button>
            <button
              type="button"
              onClick={() => onTryOnBoard(45)}
              className="min-h-[44px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
            >
              Torna alla lavagna
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Question & 4 Multiple-Choice Options */}
          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Domanda <strong className="font-mono text-slate-900 tabular-nums">{currentIndex + 1}</strong> di{' '}
                <strong className="font-mono text-slate-900 tabular-nums">{questions.length}</strong>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{currentQuestion.categoryLabel}</span>
              </span>
              <span className="font-mono tabular-nums">
                Punteggio: <strong className="text-slate-900">{score}</strong>
              </span>
            </div>

            {/* Thin progress bar */}
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 transition-all duration-200"
                style={{
                  width: `${((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
              {currentQuestion.question}
            </h2>

            <div className="space-y-3" role="radiogroup" aria-label="Opzioni di risposta">
              {currentQuestion.options.map((option, idx) => {
                const isThisCorrect = idx === currentQuestion.correctIndex;
                const isThisSelected = idx === selectedOption;

                let containerStyle =
                  'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-800';
                let badgeStyle = 'bg-slate-100 text-slate-700';

                if (hasAnswered) {
                  if (isThisCorrect) {
                    containerStyle =
                      'bg-emerald-50 border-emerald-400 text-emerald-950';
                    badgeStyle = 'bg-emerald-600 text-white';
                  } else if (isThisSelected) {
                    containerStyle = 'bg-rose-50 border-rose-300 text-rose-950';
                    badgeStyle = 'bg-rose-600 text-white';
                  } else {
                    containerStyle =
                      'bg-slate-50/60 border-slate-200 text-slate-500 opacity-75';
                    badgeStyle = 'bg-slate-200 text-slate-500';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleChooseOption(idx)}
                    className={`w-full min-h-[52px] px-4 py-3 text-left border rounded-xl transition-colors flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${containerStyle}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 ${badgeStyle}`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-snug">
                        {option}
                      </span>
                    </div>

                    {hasAnswered && isThisCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Esatta</span>
                      </span>
                    )}
                    {hasAnswered && isThisSelected && !isThisCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Errata</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {hasAnswered && (
              <div className="pt-2 space-y-4">
                <div
                  role="status"
                  className={`p-4 rounded-xl border text-sm leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <p className="font-semibold mb-1">
                    {isCorrect ? 'Risposta corretta!' : 'Non proprio!'}
                  </p>
                  <p>{currentQuestion.explanation}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {currentQuestion.visualDegrees !== undefined ? (
                    <button
                      type="button"
                      onClick={() => onTryOnBoard(currentQuestion.visualDegrees!)}
                      className="min-h-[42px] px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                    >
                      Vedi {currentQuestion.visualDegrees}° sulla lavagna
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={handleNext}
                    className="min-h-[44px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <span>
                      {currentIndex + 1 >= questions.length
                        ? 'Vedi il risultato'
                        : 'Prossima domanda'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Right: Visual Support & Scoreboard */}
          <aside className="lg:col-span-4 space-y-5">
            <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Riepilogo quiz</span>
                <span className="font-mono tabular-nums">
                  Record: <strong className="text-slate-900">{bestScore}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                  <p className="text-xs text-slate-500">Corrette</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900 mt-0.5">
                    {score}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                  <p className="text-xs text-slate-500">Rimanenti</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900 mt-0.5">
                    {questions.length - currentIndex - (hasAnswered ? 1 : 0)}
                  </p>
                </div>
              </div>

              {currentQuestion.visualDegrees !== undefined && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Schema di riferimento
                  </p>
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                    <QuizDiagram
                      degrees={currentQuestion.visualDegrees}
                      secondDegrees={currentQuestion.visualSecondDegrees}
                      revealed={hasAnswered}
                    />
                  </div>
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2.5 text-xs text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-900 text-sm">
                Ripasso veloce
              </p>
              <p>
                <strong className="text-slate-900">Complementari:</strong> somma uguale a 90°
              </p>
              <p>
                <strong className="text-slate-900">Supplementari:</strong> somma uguale a 180°
              </p>
              <p>
                <strong className="text-slate-900">Esplementari:</strong> somma uguale a 360°
              </p>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
};
