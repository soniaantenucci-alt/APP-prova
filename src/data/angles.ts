export type AngleKind =
  | 'nullo'
  | 'acuto'
  | 'retto'
  | 'ottuso'
  | 'piatto'
  | 'concavo'
  | 'giro';

export type WorkspaceMode = 'esplora' | 'goniometro' | 'guida' | 'sfida' | 'quiz' | 'forme';

export interface AngleClassification {
  kind: AngleKind;
  title: string;
  rangeLabel: string;
  shortRule: string;
  description: string;
  realLifeExample: string;
  color: string;
  softFill: string;
  textClass: string;
  accentBorderClass: string;
  convexity: 'Convesso' | 'Concavo' | 'Speciale';
}

export const ANGLE_CLASSIFICATIONS: Record<AngleKind, AngleClassification> = {
  nullo: {
    kind: 'nullo',
    title: 'Angolo Nullo',
    rangeLabel: '0°',
    shortRule: 'Esattamente 0°',
    description: 'Le due semirette sono sovrapposte e non c’è alcuna apertura tra loro.',
    realLifeExample: 'Un libro chiuso o le lancette dell’orologio esattamente alle 12:00.',
    color: '#475569',
    softFill: 'rgba(71, 85, 105, 0.14)',
    textClass: 'text-slate-700',
    accentBorderClass: 'border-slate-300',
    convexity: 'Convesso',
  },
  acuto: {
    kind: 'acuto',
    title: 'Angolo Acuto',
    rangeLabel: '1° – 89°',
    shortRule: 'Minore di 90°',
    description: 'È un angolo più stretto dell’angolo retto: la sua ampiezza è compresa tra 1° e 89°.',
    realLifeExample: 'Una fetta di pizza, la punta di una matita temperata o le forbici poco aperte.',
    color: '#0284C7',
    softFill: 'rgba(2, 132, 199, 0.16)',
    textClass: 'text-sky-700',
    accentBorderClass: 'border-sky-300',
    convexity: 'Convesso',
  },
  retto: {
    kind: 'retto',
    title: 'Angolo Retto',
    rangeLabel: '90°',
    shortRule: 'Esattamente 90°',
    description: 'Le due semirette sono perpendicolari tra loro. Si indica con un piccolo quadratino al vertice.',
    realLifeExample: 'L’angolo di un quaderno, di una finestra o le lancette alle 3:00.',
    color: '#059669',
    softFill: 'rgba(5, 150, 105, 0.16)',
    textClass: 'text-emerald-700',
    accentBorderClass: 'border-emerald-300',
    convexity: 'Convesso',
  },
  ottuso: {
    kind: 'ottuso',
    title: 'Angolo Ottuso',
    rangeLabel: '91° – 179°',
    shortRule: 'Tra 90° e 180°',
    description: 'È più ampio di un angolo retto ma non arriva a formare una linea dritta.',
    realLifeExample: 'Una sedia a sdraio reclinata, un ventaglio aperto o le lancette alle 10:10.',
    color: '#D97706',
    softFill: 'rgba(217, 119, 6, 0.16)',
    textClass: 'text-amber-700',
    accentBorderClass: 'border-amber-300',
    convexity: 'Convesso',
  },
  piatto: {
    kind: 'piatto',
    title: 'Angolo Piatto',
    rangeLabel: '180°',
    shortRule: 'Esattamente 180°',
    description: 'Le due semirette sono opposte e formano una linea retta. Vale quanto due angoli retti.',
    realLifeExample: 'Un righello appoggiato sul banco, un libro aperto del tutto o le 6:00 sull’orologio.',
    color: '#4F46E5',
    softFill: 'rgba(79, 70, 229, 0.15)',
    textClass: 'text-indigo-700',
    accentBorderClass: 'border-indigo-300',
    convexity: 'Convesso',
  },
  concavo: {
    kind: 'concavo',
    title: 'Angolo Concavo',
    rangeLabel: '181° – 359°',
    shortRule: 'Maggiore di 180°',
    description: 'Supera l’angolo piatto e contiene i prolungamenti dei suoi lati.',
    realLifeExample: 'Una torta a cui è stata tolta solo una fetta: ciò che resta è concavo.',
    color: '#E11D48',
    softFill: 'rgba(225, 29, 72, 0.14)',
    textClass: 'text-rose-700',
    accentBorderClass: 'border-rose-300',
    convexity: 'Concavo',
  },
  giro: {
    kind: 'giro',
    title: 'Angolo Giro',
    rangeLabel: '360°',
    shortRule: 'Esattamente 360°',
    description: 'La semiretta ha compiuto una rotazione completa tornando sulla posizione di partenza.',
    realLifeExample: 'Un giro completo su se stessi o il quadrante intero di un orologio.',
    color: '#0D9488',
    softFill: 'rgba(13, 148, 136, 0.15)',
    textClass: 'text-teal-700',
    accentBorderClass: 'border-teal-300',
    convexity: 'Speciale',
  },
};

export function classifyAngle(degrees: number): AngleClassification {
  const rounded = Math.round(degrees);
  if (rounded <= 0) return ANGLE_CLASSIFICATIONS.nullo;
  if (rounded < 90) return ANGLE_CLASSIFICATIONS.acuto;
  if (rounded === 90) return ANGLE_CLASSIFICATIONS.retto;
  if (rounded < 180) return ANGLE_CLASSIFICATIONS.ottuso;
  if (rounded === 180) return ANGLE_CLASSIFICATIONS.piatto;
  if (rounded < 360) return ANGLE_CLASSIFICATIONS.concavo;
  return ANGLE_CLASSIFICATIONS.giro;
}

export interface AnglePreset {
  label: string;
  degrees: number;
  kind: AngleKind;
}

export const ANGLE_PRESETS: AnglePreset[] = [
  { label: 'Nullo', degrees: 0, kind: 'nullo' },
  { label: 'Acuto', degrees: 45, kind: 'acuto' },
  { label: 'Retto', degrees: 90, kind: 'retto' },
  { label: 'Ottuso', degrees: 130, kind: 'ottuso' },
  { label: 'Piatto', degrees: 180, kind: 'piatto' },
  { label: 'Concavo', degrees: 240, kind: 'concavo' },
  { label: 'Giro', degrees: 360, kind: 'giro' },
];

export interface AngleGuideItem {
  kind: AngleKind;
  sampleDegrees: number;
}

export const GUIDE_ITEMS: AngleGuideItem[] = [
  { kind: 'nullo', sampleDegrees: 0 },
  { kind: 'acuto', sampleDegrees: 45 },
  { kind: 'retto', sampleDegrees: 90 },
  { kind: 'ottuso', sampleDegrees: 135 },
  { kind: 'piatto', sampleDegrees: 180 },
  { kind: 'concavo', sampleDegrees: 250 },
  { kind: 'giro', sampleDegrees: 360 },
];

export type ChallengeType = 'build' | 'measure';

export interface AngleChallenge {
  id: string;
  type: ChallengeType;
  prompt: string;
  hint: string;
  targetDegrees: number;
  baseRotation: number;
  tolerance: number;
}

const BUILD_PROMPTS: Array<{ degrees: number; prompt: string; hint: string }> = [
  {
    degrees: 30,
    prompt: 'Costruisci un angolo acuto di 30°',
    hint: 'Un angolo di 30° è un terzo di un angolo retto (90°).',
  },
  {
    degrees: 45,
    prompt: 'Costruisci un angolo acuto di 45°',
    hint: '45° è esattamente la metà di un angolo retto!',
  },
  {
    degrees: 60,
    prompt: 'Costruisci un angolo acuto di 60°',
    hint: 'È l’ampiezza di ciascun angolo di un triangolo equilatero.',
  },
  {
    degrees: 90,
    prompt: 'Forma un angolo retto (90°)',
    hint: 'Le due semirette devono essere perpendicolari, come l’angolo di un quaderno.',
  },
  {
    degrees: 120,
    prompt: 'Costruisci un angolo ottuso di 120°',
    hint: 'Supera l’angolo retto di 30° (90° + 30° = 120°).',
  },
  {
    degrees: 150,
    prompt: 'Costruisci un angolo ottuso di 150°',
    hint: 'Mancano solo 30° per arrivare all’angolo piatto (180°).',
  },
  {
    degrees: 180,
    prompt: 'Forma un angolo piatto (180°)',
    hint: 'Le due semirette devono formare una linea dritta.',
  },
  {
    degrees: 225,
    prompt: 'Costruisci un angolo concavo di 225°',
    hint: 'Supera l’angolo piatto di 45° (180° + 45° = 225°).',
  },
  {
    degrees: 270,
    prompt: 'Costruisci un angolo concavo di 270°',
    hint: 'Equivale a tre angoli retti (3 × 90° = 270°).',
  },
];

const MEASURE_ANGLES = [25, 40, 55, 70, 90, 110, 135, 160];

export function createChallenge(preferredType?: ChallengeType, previousId?: string): AngleChallenge {
  const type: ChallengeType =
    preferredType ?? (Math.random() < 0.5 ? 'build' : 'measure');

  if (type === 'build') {
    const candidates = BUILD_PROMPTS.filter((item) => `build-${item.degrees}` !== previousId);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? BUILD_PROMPTS[0];
    const baseOptions = [0, 0, 15, -20, 30];
    const baseRotation = baseOptions[Math.floor(Math.random() * baseOptions.length)];
    return {
      id: `build-${chosen.degrees}-${Date.now()}`,
      type: 'build',
      prompt: chosen.prompt,
      hint: chosen.hint,
      targetDegrees: chosen.degrees,
      baseRotation,
      tolerance: 2,
    };
  }

  const candidates = MEASURE_ANGLES.filter((deg) => `measure-${deg}` !== previousId);
  const target = candidates[Math.floor(Math.random() * candidates.length)] ?? 55;
  const baseRotation = [0, 15, 30, -15, 45][Math.floor(Math.random() * 5)];
  return {
    id: `measure-${target}-${Date.now()}`,
    type: 'measure',
    prompt: 'Usa il goniometro per misurare questo angolo',
    hint: 'Allinea il centro del goniometro sul vertice O e lo 0° sulla semiretta a, poi leggi il numero sulla semiretta b.',
    targetDegrees: target,
    baseRotation,
    tolerance: 3,
  };
}

export function normalizeAngle360(deg: number): number {
  let res = deg % 360;
  if (res < 0) res += 360;
  return res;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
