import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { GeometryCanvas, ProtractorState } from './components/GeometryCanvas';
import { ControlDeck } from './components/ControlDeck';
import { AngleGuideView } from './components/AngleGuideView';
import { ChallengePanel } from './components/ChallengePanel';
import { QuizView } from './components/QuizView';
import { ShapesAreaView } from './components/ShapesAreaView';
import {
  AngleChallenge,
  ChallengeType,
  WorkspaceMode,
  classifyAngle,
  createChallenge,
} from './data/angles';

const STORAGE_KEY = 'angololab_progress_v1';

interface ProgressState {
  solvedCount: number;
  streak: number;
  bestQuizScore: number;
}

const DEFAULT_PROTRACTOR: ProtractorState = {
  visible: false,
  x: 380,
  y: 290,
  rotation: 0,
  fullCircle: false,
};

export default function App() {
  const [mode, setMode] = useState<WorkspaceMode>('esplora');
  const [baseAngle, setBaseAngle] = useState<number>(0);
  const [amplitude, setAmplitude] = useState<number>(45);
  const [snapStep, setSnapStep] = useState<number>(1);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [protractor, setProtractor] = useState<ProtractorState>(DEFAULT_PROTRACTOR);

  const [challenge, setChallenge] = useState<AngleChallenge>(() =>
    createChallenge('build')
  );
  const [feedback, setFeedback] = useState<{
    status: 'idle' | 'success' | 'retry';
    message: string;
  }>({ status: 'idle', message: '' });

  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ProgressState>;
        return {
          solvedCount: typeof parsed.solvedCount === 'number' ? parsed.solvedCount : 0,
          streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
          bestQuizScore: typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : 0,
        };
      }
    } catch {
      // Ignore storage read errors
    }
    return { solvedCount: 0, streak: 0, bestQuizScore: 0 };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write errors
    }
  }, [progress]);

  const startChallenge = (preferredType?: ChallengeType) => {
    const next = createChallenge(preferredType, challenge.id);
    setChallenge(next);
    setFeedback({ status: 'idle', message: '' });
    setBaseAngle(next.baseRotation);

    if (next.type === 'measure') {
      setAmplitude(next.targetDegrees);
      setProtractor({
        visible: true,
        x: 205,
        y: 190,
        rotation: 0,
        fullCircle: next.targetDegrees > 180,
      });
    } else {
      const startAmp = next.targetDegrees === 15 ? 45 : 15;
      setAmplitude(startAmp);
      setProtractor((prev) => ({
        ...prev,
        visible: false,
      }));
    }
  };

  const handleSelectMode = (nextMode: WorkspaceMode) => {
    setMode(nextMode);
    if (nextMode === 'goniometro') {
      setProtractor((prev) => ({
        ...prev,
        visible: true,
        x: 380,
        y: 290,
        rotation: baseAngle,
        fullCircle: amplitude > 180 ? true : prev.fullCircle,
      }));
    } else if (nextMode === 'sfida') {
      startChallenge(challenge.type);
    }
  };

  const handleReset = () => {
    if (mode === 'sfida') {
      startChallenge(challenge.type);
      return;
    }
    setBaseAngle(0);
    setAmplitude(45);
    setSnapStep(1);
    setShowGrid(true);
    setProtractor({
      ...DEFAULT_PROTRACTOR,
      visible: mode === 'goniometro',
    });
  };

  const handleChangeAmplitude = (nextAmp: number) => {
    const clamped = Math.max(0, Math.min(360, nextAmp));
    setAmplitude(clamped);
    if (protractor.visible && clamped > 180 && !protractor.fullCircle) {
      setProtractor((prev) => ({ ...prev, fullCircle: true }));
    }
  };

  const handleAlignProtractor = () => {
    setProtractor((prev) => ({
      ...prev,
      visible: true,
      x: 380,
      y: 290,
      rotation: baseAngle,
      fullCircle: amplitude > 180 ? true : prev.fullCircle,
    }));
  };

  const handleTryFromGuide = (degrees: number) => {
    setBaseAngle(0);
    setAmplitude(degrees);
    setProtractor((prev) => ({
      ...prev,
      fullCircle: degrees > 180 ? true : prev.fullCircle,
    }));
    setMode('esplora');
  };

  const handleCheckBuild = () => {
    const diff = Math.abs(Math.round(amplitude) - challenge.targetDegrees);
    if (diff <= challenge.tolerance) {
      const info = classifyAngle(challenge.targetDegrees);
      setProgress((prev) => ({
        ...prev,
        solvedCount: prev.solvedCount + 1,
        streak: prev.streak + 1,
      }));
      setFeedback({
        status: 'success',
        message: `Bravissimo! Hai costruito un ${info.title.toLowerCase()} di ${Math.round(amplitude)}°.`,
      });
    } else {
      setProgress((prev) => ({ ...prev, streak: 0 }));
      const direction =
        Math.round(amplitude) < challenge.targetDegrees
          ? 'aprire di più'
          : 'chiudere un po’';
      setFeedback({
        status: 'retry',
        message: `Quasi! Sei a ${Math.round(amplitude)}°, prova a ${direction} la semiretta b per arrivare a ${challenge.targetDegrees}°.`,
      });
    }
  };

  const handleSubmitMeasure = (guessDegrees: number) => {
    const diff = Math.abs(Math.round(guessDegrees) - challenge.targetDegrees);
    if (diff <= challenge.tolerance) {
      const info = classifyAngle(challenge.targetDegrees);
      setProgress((prev) => ({
        ...prev,
        solvedCount: prev.solvedCount + 1,
        streak: prev.streak + 1,
      }));
      setFeedback({
        status: 'success',
        message: `Esatto! L’angolo misura proprio ${challenge.targetDegrees}° (${info.title}).`,
      });
    } else {
      setProgress((prev) => ({ ...prev, streak: 0 }));
      setFeedback({
        status: 'retry',
        message: `Hai risposto ${Math.round(guessDegrees)}°. Controlla che il centro del goniometro sia su O e lo 0° sulla semiretta a, poi riprova!`,
      });
    }
  };

  const isMeasureChallenge = mode === 'sfida' && challenge.type === 'measure';
  const hideMeasurement = isMeasureChallenge && feedback.status !== 'success';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar mode={mode} onSelectMode={handleSelectMode} onReset={handleReset} />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {mode === 'guida' ? (
          <AngleGuideView onTryAngle={handleTryFromGuide} />
        ) : mode === 'forme' ? (
          <ShapesAreaView />
        ) : mode === 'quiz' ? (
          <QuizView
            bestScore={progress.bestQuizScore}
            onUpdateBestScore={(nextBest) =>
              setProgress((prev) => ({ ...prev, bestQuizScore: nextBest }))
            }
            onTryOnBoard={handleTryFromGuide}
          />
        ) : (
          <div className="space-y-6">
            {/* Concise Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  {mode === 'esplora' && 'Esplora e misura gli angoli'}
                  {mode === 'goniometro' && 'Misura con il goniometro'}
                  {mode === 'sfida' && 'Sfida di geometria'}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {mode === 'esplora' &&
                    'Trascina le semirette sulla lavagna o usa i comandi a destra per cambiare l’ampiezza in tempo reale.'}
                  {mode === 'goniometro' &&
                    'Trascina il goniometro dal centro per appoggiarlo sul vertice O e ruotalo dalla maniglia blu sullo 0°.'}
                  {mode === 'sfida' &&
                    'Metti alla prova quello che hai imparato costruendo e misurando gli angoli.'}
                </p>
              </div>

              {/* Clean segmented mode selector inside workspace */}
              <div
                className="inline-flex items-center p-1 bg-slate-200/75 rounded-xl self-start sm:self-auto shrink-0"
                role="tablist"
                aria-label="Modalità di lavoro"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'esplora'}
                  onClick={() => handleSelectMode('esplora')}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    mode === 'esplora'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Esplora
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'goniometro'}
                  onClick={() => handleSelectMode('goniometro')}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    mode === 'goniometro'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Goniometro
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'sfida'}
                  onClick={() => handleSelectMode('sfida')}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    mode === 'sfida'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sfida
                </button>
              </div>
            </div>

            {/* Two-Zone Sandbox Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                <GeometryCanvas
                  baseAngle={baseAngle}
                  amplitude={amplitude}
                  snapStep={snapStep}
                  showGrid={showGrid}
                  hideMeasurement={hideMeasurement}
                  lockRays={isMeasureChallenge}
                  protractor={protractor}
                  onChangeAngles={(nextBase, nextAmp) => {
                    setBaseAngle(nextBase);
                    setAmplitude(nextAmp);
                    if (mode === 'sfida' && feedback.status !== 'idle') {
                      setFeedback({ status: 'idle', message: '' });
                    }
                  }}
                  onChangeProtractor={setProtractor}
                />

                {mode === 'goniometro' && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
                    <div>
                      <p className="font-semibold text-slate-900 mb-1">1. Centra il vertice</p>
                      <p>Porta il mirino centrale (+) del goniometro esattamente sul punto O.</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 mb-1">2. Allinea lo zero</p>
                      <p>Ruota il goniometro fino a far coincidere la linea dello 0° con la semiretta a.</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 mb-1">3. Leggi la misura</p>
                      <p>Guarda quale tacca dei gradi incrocia la semiretta arancione b.</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 xl:col-span-4">
                {mode === 'sfida' ? (
                  <ChallengePanel
                    challenge={challenge}
                    currentAmplitude={amplitude}
                    solvedCount={progress.solvedCount}
                    streak={progress.streak}
                    onCheckBuild={handleCheckBuild}
                    onSubmitMeasure={handleSubmitMeasure}
                    onNextChallenge={startChallenge}
                    feedback={feedback}
                  />
                ) : (
                  <ControlDeck
                    baseAngle={baseAngle}
                    amplitude={amplitude}
                    snapStep={snapStep}
                    showGrid={showGrid}
                    protractor={protractor}
                    onChangeAmplitude={handleChangeAmplitude}
                    onToggleSnap={() => setSnapStep((s) => (s === 1 ? 5 : 1))}
                    onToggleGrid={() => setShowGrid((g) => !g)}
                    onChangeProtractor={setProtractor}
                    onAlignProtractor={handleAlignProtractor}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
