export type ShapeKind =
  | 'quadrato'
  | 'rettangolo'
  | 'triangolo'
  | 'parallelogramma'
  | 'rombo'
  | 'trapezio'
  | 'libero';

export interface ShapeDefinition {
  id: ShapeKind;
  name: string;
  formulaText: string;
  perimeterFormulaText: string;
  tip: string;
}

export const SHAPE_DEFINITIONS: ShapeDefinition[] = [
  {
    id: 'quadrato',
    name: 'Quadrato',
    formulaText: 'A = l × l',
    perimeterFormulaText: '2p = l × 4',
    tip: 'Tutti e 4 i lati sono uguali e tutti gli angoli sono retti (90°).',
  },
  {
    id: 'rettangolo',
    name: 'Rettangolo',
    formulaText: 'A = b × h',
    perimeterFormulaText: '2p = (b + h) × 2',
    tip: 'I lati opposti sono uguali a due a due e tutti gli angoli misurano 90°.',
  },
  {
    id: 'triangolo',
    name: 'Triangolo',
    formulaText: 'A = (b × h) : 2',
    perimeterFormulaText: '2p = l₁ + l₂ + l₃',
    tip: 'L’area è la metà di un rettangolo con la stessa base e la stessa altezza!',
  },
  {
    id: 'parallelogramma',
    name: 'Parallelogramma',
    formulaText: 'A = b × h',
    perimeterFormulaText: '2p = (b + l) × 2',
    tip: 'Ha i lati opposti paralleli. L’altezza h cade perpendicolare sulla base.',
  },
  {
    id: 'rombo',
    name: 'Rombo',
    formulaText: 'A = (D × d) : 2',
    perimeterFormulaText: '2p = l × 4',
    tip: 'Tutti i lati sono uguali e le due diagonali D e d si incrociano ad angolo retto.',
  },
  {
    id: 'trapezio',
    name: 'Trapezio',
    formulaText: 'A = ((B + b) × h) : 2',
    perimeterFormulaText: '2p = B + b + l₁ + l₂',
    tip: 'Ha due basi parallele (base maggiore B e base minore b) separate dall’altezza h.',
  },
  {
    id: 'libero',
    name: 'Poligono libero',
    formulaText: 'Calcolo su griglia',
    perimeterFormulaText: 'Somma dei lati',
    tip: 'Fai clic sui punti della griglia per disegnare qualsiasi poligono e misurarne l’area.',
  },
];

export interface GridPoint {
  x: number; // in cm (grid units)
  y: number; // in cm (grid units, top-down on grid)
}

export function polygonAreaCm2(points: GridPoint[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    sum += p1.x * p2.y - p2.x * p1.y;
  }
  return Math.abs(sum) / 2;
}

export function polygonPerimeterCm(points: GridPoint[], closed: boolean): number {
  if (points.length < 2) return 0;
  let total = 0;
  const limit = closed ? points.length : points.length - 1;
  for (let i = 0; i < limit; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    total += Math.hypot(p2.x - p1.x, p2.y - p1.y);
  }
  return total;
}

export function classifyPolygonName(vertexCount: number): string {
  switch (vertexCount) {
    case 3:
      return 'Triangolo';
    case 4:
      return 'Quadrilatero';
    case 5:
      return 'Pentagono';
    case 6:
      return 'Esagono';
    case 7:
      return 'Ettagono';
    case 8:
      return 'Ottagono';
    default:
      return `Poligono (${vertexCount} lati)`;
  }
}

export function formatNum(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1).replace('.', ',');
}

export interface LiveShapeDimensions {
  squareSide: number;
  rectB: number;
  rectH: number;
  triB: number;
  triH: number;
  triApexOffset: number;
  paraB: number;
  paraH: number;
  paraSlant: number;
  rhombusD: number;
  rhombusd: number;
  trapB: number;
  trapb: number;
  trapH: number;
}

export interface FormulaStep {
  stepNumber: 1 | 2 | 3;
  title: string;
  expression: string;
  note: string;
}

export interface ShapeCardFormulaData {
  id: Exclude<ShapeKind, 'libero'>;
  name: string;
  properties: string;
  dimensionsSummary: string;
  areaSteps: [FormulaStep, FormulaStep, FormulaStep];
  perimeterSteps: [FormulaStep, FormulaStep, FormulaStep];
}

export function buildShapeFormulaCards(
  dims: LiveShapeDimensions
): ShapeCardFormulaData[] {
  const sqArea = dims.squareSide * dims.squareSide;
  const sqPerim = dims.squareSide * 4;

  const rectArea = dims.rectB * dims.rectH;
  const rectSum = dims.rectB + dims.rectH;
  const rectPerim = rectSum * 2;

  const triProd = dims.triB * dims.triH;
  const triArea = triProd / 2;
  const triSide2 = Math.hypot(dims.triB - dims.triApexOffset, dims.triH);
  const triSide3 = Math.hypot(dims.triApexOffset, dims.triH);
  const triPerim = dims.triB + triSide2 + triSide3;

  const paraArea = dims.paraB * dims.paraH;
  const paraSide = Math.hypot(dims.paraSlant, dims.paraH);
  const paraSum = dims.paraB + paraSide;
  const paraPerim = paraSum * 2;

  const romboProd = dims.rhombusD * dims.rhombusd;
  const romboArea = romboProd / 2;
  const romboSide = Math.hypot(dims.rhombusD / 2, dims.rhombusd / 2);
  const romboPerim = romboSide * 4;

  const trapBaseSum = dims.trapB + dims.trapb;
  const trapProd = trapBaseSum * dims.trapH;
  const trapArea = trapProd / 2;
  const trapSide = Math.hypot((dims.trapB - dims.trapb) / 2, dims.trapH);
  const trapPerim = dims.trapB + dims.trapb + trapSide * 2;

  return [
    {
      id: 'quadrato',
      name: 'Quadrato',
      properties: '4 lati uguali · 4 angoli di 90°',
      dimensionsSummary: `l = ${dims.squareSide} cm`,
      areaSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: 'A = l × l',
          note: 'Moltiplica la misura del lato per se stessa.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci i numeri',
          expression: `A = ${dims.squareSide} × ${dims.squareSide}`,
          note: `Il lato misura ${dims.squareSide} cm.`,
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `A = ${sqArea} cm²`,
          note: `Contiene esattamente ${sqArea} quadretti da 1 cm².`,
        },
      ],
      perimeterSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: '2p = l × 4',
          note: 'I 4 lati hanno tutti la stessa lunghezza.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci i numeri',
          expression: `2p = ${dims.squareSide} × 4`,
          note: `Ripeti il lato di ${dims.squareSide} cm per 4 volte.`,
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `2p = ${sqPerim} cm`,
          note: 'Il contorno totale misura in centimetri lineari.',
        },
      ],
    },
    {
      id: 'rettangolo',
      name: 'Rettangolo',
      properties: 'Lati opposti uguali · 4 angoli di 90°',
      dimensionsSummary: `b = ${dims.rectB} cm · h = ${dims.rectH} cm`,
      areaSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: 'A = b × h',
          note: 'Moltiplica la base per l’altezza.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci i numeri',
          expression: `A = ${dims.rectB} × ${dims.rectH}`,
          note: `${dims.rectB} colonne di ${dims.rectH} quadretti ciascuna.`,
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `A = ${rectArea} cm²`,
          note: `L’area totale è ${rectArea} centimetri quadrati.`,
        },
      ],
      perimeterSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: '2p = (b + h) × 2',
          note: 'Somma base e altezza, poi raddoppia.',
        },
        {
          stepNumber: 2,
          title: 'Somma base e altezza',
          expression: `2p = (${dims.rectB} + ${dims.rectH}) × 2 = ${rectSum} × 2`,
          note: `Il semiperimetro (b + h) vale ${rectSum} cm.`,
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `2p = ${rectPerim} cm`,
          note: 'Moltiplicando per 2 trovi tutto il contorno.',
        },
      ],
    },
    {
      id: 'triangolo',
      name: 'Triangolo',
      properties: '3 lati · Somma angoli interni 180°',
      dimensionsSummary: `b = ${dims.triB} cm · h = ${dims.triH} cm`,
      areaSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: 'A = (b × h) : 2',
          note: 'È la metà dell’area di un rettangolo con stessa base e altezza.',
        },
        {
          stepNumber: 2,
          title: 'Moltiplica base per altezza',
          expression: `A = (${dims.triB} × ${dims.triH}) : 2 = ${triProd} : 2`,
          note: `Prima calcoli ${dims.triB} × ${dims.triH} = ${triProd}.`,
        },
        {
          stepNumber: 3,
          title: 'Dividi per 2',
          expression: `A = ${formatNum(triArea)} cm²`,
          note: 'Dividendo per 2 ottieni l’area del triangolo.',
        },
      ],
      perimeterSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: '2p = l₁ + l₂ + l₃',
          note: 'Somma le lunghezze di tutti e tre i lati.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci i lati',
          expression: `2p = ${formatNum(dims.triB)} + ${formatNum(triSide2)} + ${formatNum(triSide3)}`,
          note: 'Ogni lato si misura lungo il bordo esterno.',
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `2p = ${formatNum(triPerim)} cm`,
          note: 'Somma completata dei tre lati del triangolo.',
        },
      ],
    },
    {
      id: 'parallelogramma',
      name: 'Parallelogramma',
      properties: 'Lati opposti paralleli e congruenti',
      dimensionsSummary: `b = ${dims.paraB} cm · h = ${dims.paraH} cm`,
      areaSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: 'A = b × h',
          note: 'Spostando il triangolo laterale formi un rettangolo equivalente.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci i numeri',
          expression: `A = ${dims.paraB} × ${dims.paraH}`,
          note: 'Usa sempre l’altezza h perpendicolare alla base, non il lato obliquo.',
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `A = ${paraArea} cm²`,
          note: `L’area misura ${paraArea} centimetri quadrati.`,
        },
      ],
      perimeterSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: '2p = (b + l) × 2',
          note: 'Somma la base e il lato obliquo, poi moltiplica per 2.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci i numeri',
          expression: `2p = (${dims.paraB} + ${formatNum(paraSide)}) × 2 = ${formatNum(paraSum)} × 2`,
          note: `Il lato obliquo misura ${formatNum(paraSide)} cm.`,
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `2p = ${formatNum(paraPerim)} cm`,
          note: 'Questo è il perimetro del parallelogramma.',
        },
      ],
    },
    {
      id: 'rombo',
      name: 'Rombo',
      properties: '4 lati uguali · Diagonali perpendicolari',
      dimensionsSummary: `D = ${dims.rhombusD} cm · d = ${dims.rhombusd} cm`,
      areaSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: 'A = (D × d) : 2',
          note: 'Il rombo occupa metà del rettangolo costruito sulle due diagonali.',
        },
        {
          stepNumber: 2,
          title: 'Moltiplica le diagonali',
          expression: `A = (${dims.rhombusD} × ${dims.rhombusd}) : 2 = ${romboProd} : 2`,
          note: `Prima moltiplica D × d = ${romboProd}.`,
        },
        {
          stepNumber: 3,
          title: 'Dividi per 2',
          expression: `A = ${formatNum(romboArea)} cm²`,
          note: 'La metà del prodotto delle diagonali è l’area.',
        },
      ],
      perimeterSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: '2p = l × 4',
          note: 'Come nel quadrato, tutti i 4 lati sono congruenti.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci il lato',
          expression: `2p = ${formatNum(romboSide)} × 4`,
          note: `Ogni lato del rombo misura ${formatNum(romboSide)} cm.`,
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `2p = ${formatNum(romboPerim)} cm`,
          note: 'Contorno completo del rombo.',
        },
      ],
    },
    {
      id: 'trapezio',
      name: 'Trapezio',
      properties: '2 basi parallele · Altezza tra le basi',
      dimensionsSummary: `B = ${dims.trapB} cm · b = ${dims.trapb} cm · h = ${dims.trapH} cm`,
      areaSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: 'A = ((B + b) × h) : 2',
          note: 'Somma le due basi, moltiplica per l’altezza e dividi per 2.',
        },
        {
          stepNumber: 2,
          title: 'Calcola somma e prodotto',
          expression: `A = ((${dims.trapB} + ${dims.trapb}) × ${dims.trapH}) : 2 = (${trapBaseSum} × ${dims.trapH}) : 2 = ${trapProd} : 2`,
          note: `La somma delle basi B + b è ${trapBaseSum} cm.`,
        },
        {
          stepNumber: 3,
          title: 'Dividi per 2',
          expression: `A = ${formatNum(trapArea)} cm²`,
          note: `Area finale uguale a ${formatNum(trapArea)} cm².`,
        },
      ],
      perimeterSteps: [
        {
          stepNumber: 1,
          title: 'Scrivi la formula',
          expression: '2p = B + b + l₁ + l₂',
          note: 'Somma base maggiore, base minore e i due lati obliqui.',
        },
        {
          stepNumber: 2,
          title: 'Sostituisci le misure',
          expression: `2p = ${dims.trapB} + ${dims.trapb} + ${formatNum(trapSide)} + ${formatNum(trapSide)}`,
          note: `I due lati obliqui qui misurano ${formatNum(trapSide)} cm ciascuno.`,
        },
        {
          stepNumber: 3,
          title: 'Calcola il risultato',
          expression: `2p = ${formatNum(trapPerim)} cm`,
          note: 'Somma totale del contorno del trapezio.',
        },
      ],
    },
  ];
}

