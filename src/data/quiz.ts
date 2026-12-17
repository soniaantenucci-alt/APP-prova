export type QuizCategory = 'tutti' | 'tipi' | 'relazioni' | 'proprieta' | 'forme';

export interface QuizQuestion {
  id: string;
  category: Exclude<QuizCategory, 'tutti'>;
  categoryLabel: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  visualDegrees?: number;
  visualSecondDegrees?: number; // for showing a complementary/supplementary pair
}

export const QUIZ_CATEGORIES: Array<{ id: QuizCategory; label: string }> = [
  { id: 'tutti', label: 'Tutti gli argomenti' },
  { id: 'tipi', label: 'Tipi di angoli' },
  { id: 'relazioni', label: 'Complementari e supplementari' },
  { id: 'proprieta', label: 'Proprietà e bisettrice' },
  { id: 'forme', label: 'Perimetro e area' },
];

export const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'q-giro',
    category: 'tipi',
    categoryLabel: 'Tipi di angoli',
    question: 'Quanti gradi misura esattamente un angolo giro?',
    options: ['90°', '180°', '270°', '360°'],
    correctIndex: 3,
    explanation: 'Un angolo giro corrisponde a una rotazione completa della semiretta e misura esattamente 360°.',
    visualDegrees: 360,
  },
  {
    id: 'q-piatto-retti',
    category: 'tipi',
    categoryLabel: 'Tipi di angoli',
    question: 'Quanti angoli retti servono per formare un angolo piatto?',
    options: ['1 angolo retto', '2 angoli retti', '3 angoli retti', '4 angoli retti'],
    correctIndex: 1,
    explanation: 'Un angolo piatto misura 180°, cioè esattamente il doppio di un angolo retto (90° + 90° = 180°).',
    visualDegrees: 180,
  },
  {
    id: 'q-acuto-def',
    category: 'tipi',
    categoryLabel: 'Tipi di angoli',
    question: 'Quando un angolo si dice acuto?',
    options: [
      'Quando misura esattamente 90°',
      'Quando è maggiore di 0° e minore di 90°',
      'Quando è maggiore di 90° e minore di 180°',
      'Quando è maggiore di 180°',
    ],
    correctIndex: 1,
    explanation: 'Un angolo acuto ha un’ampiezza compresa tra 1° e 89°, cioè è più stretto dell’angolo retto.',
    visualDegrees: 45,
  },
  {
    id: 'q-concavo-def',
    category: 'tipi',
    categoryLabel: 'Tipi di angoli',
    question: 'Un angolo di 240° come viene classificato?',
    options: ['Ottuso', 'Piatto', 'Concavo', 'Nullo'],
    correctIndex: 2,
    explanation: 'Tutti gli angoli con ampiezza maggiore di 180° e minore di 360° si chiamano angoli concavi.',
    visualDegrees: 240,
  },
  {
    id: 'q-nullo',
    category: 'tipi',
    categoryLabel: 'Tipi di angoli',
    question: 'Che ampiezza ha un angolo nullo?',
    options: ['0°', '1°', '45°', '360°'],
    correctIndex: 0,
    explanation: 'Nell’angolo nullo le due semirette sono sovrapposte senza alcuna apertura: la sua ampiezza è 0°.',
    visualDegrees: 0,
  },
  {
    id: 'q-compl-def',
    category: 'relazioni',
    categoryLabel: 'Complementari e supplementari',
    question: 'Due angoli si dicono complementari quando la loro somma è:',
    options: ['90° (angolo retto)', '180° (angolo piatto)', '270°', '360° (angolo giro)'],
    correctIndex: 0,
    explanation: 'Due angoli sono complementari quando, sommati insieme, formano un angolo retto di 90°.',
    visualDegrees: 35,
    visualSecondDegrees: 55,
  },
  {
    id: 'q-compl-calc',
    category: 'relazioni',
    categoryLabel: 'Complementari e supplementari',
    question: 'Qual è l’angolo complementare di un angolo di 35°?',
    options: ['45°', '55°', '65°', '145°'],
    correctIndex: 1,
    explanation: 'Per arrivare a 90° bisogna calcolare 90° − 35° = 55°.',
    visualDegrees: 35,
    visualSecondDegrees: 55,
  },
  {
    id: 'q-supp-def',
    category: 'relazioni',
    categoryLabel: 'Complementari e supplementari',
    question: 'Due angoli si dicono supplementari quando la loro somma è:',
    options: ['90° (angolo retto)', '180° (angolo piatto)', '270°', '360° (angolo giro)'],
    correctIndex: 1,
    explanation: 'Due angoli sono supplementari quando insieme formano un angolo piatto di 180°.',
    visualDegrees: 60,
    visualSecondDegrees: 120,
  },
  {
    id: 'q-supp-calc',
    category: 'relazioni',
    categoryLabel: 'Complementari e supplementari',
    question: 'Se un angolo misura 115°, quanto misura il suo supplementare?',
    options: ['65°', '75°', '85°', '245°'],
    correctIndex: 0,
    explanation: 'La somma di due angoli supplementari è 180°, quindi 180° − 115° = 65°.',
    visualDegrees: 115,
    visualSecondDegrees: 65,
  },
  {
    id: 'q-espl-def',
    category: 'relazioni',
    categoryLabel: 'Complementari e supplementari',
    question: 'Come si chiamano due angoli la cui somma è 360° (un angolo giro)?',
    options: ['Complementari', 'Supplementari', 'Esplementari', 'Adiacenti'],
    correctIndex: 2,
    explanation: 'Due angoli che insieme completano l’angolo giro (360°) si chiamano esplementari.',
    visualDegrees: 120,
    visualSecondDegrees: 240,
  },
  {
    id: 'q-espl-calc',
    category: 'relazioni',
    categoryLabel: 'Complementari e supplementari',
    question: 'Quanto misura l’angolo esplementare di un angolo piatto (180°)?',
    options: ['90°', '180°', '270°', '360°'],
    correctIndex: 1,
    explanation: 'Poiché la somma deve essere 360°, calcoliamo 360° − 180° = 180°.',
    visualDegrees: 180,
    visualSecondDegrees: 180,
  },
  {
    id: 'q-bisettrice',
    category: 'proprieta',
    categoryLabel: 'Proprietà e bisettrice',
    question: 'Che cosa fa la bisettrice di un angolo?',
    options: [
      'Raddoppia l’ampiezza dell’angolo',
      'Divide l’angolo in due angoli congruenti (uguali)',
      'Forma sempre un angolo di 90°',
      'Prolunga i lati dell’angolo',
    ],
    correctIndex: 1,
    explanation: 'La bisettrice è la semiretta che parte dal vertice e divide l’angolo in due parti esattamente uguali.',
    visualDegrees: 80,
  },
  {
    id: 'q-bisettrice-calc',
    category: 'proprieta',
    categoryLabel: 'Proprietà e bisettrice',
    question: 'La bisettrice divide un angolo di 130° in due angoli. Quanto misura ciascuno?',
    options: ['55°', '60°', '65°', '75°'],
    correctIndex: 2,
    explanation: 'Dividendo l’ampiezza a metà otteniamo 130° : 2 = 65° per ciascun angolo.',
    visualDegrees: 130,
  },
  {
    id: 'q-opposti',
    category: 'proprieta',
    categoryLabel: 'Proprietà e bisettrice',
    question: 'Due angoli opposti al vertice hanno sempre:',
    options: [
      'Somma uguale a 90°',
      'La stessa ampiezza (sono congruenti)',
      'Un lato in comune',
      'Ampiezza minore di 90°',
    ],
    correctIndex: 1,
    explanation: 'Quando due rette si incrociano, gli angoli opposti al vertice sono sempre congruenti, cioè hanno la stessa misura.',
  },
  {
    id: 'q-adiacenti',
    category: 'proprieta',
    categoryLabel: 'Proprietà e bisettrice',
    question: 'Due angoli adiacenti hanno il vertice e un lato in comune, e gli altri due lati sono semirette opposte. Qual è la loro somma?',
    options: ['90°', '180°', '270°', '360°'],
    correctIndex: 1,
    explanation: 'Poiché i lati non comuni formano una linea retta, due angoli adiacenti sono sempre supplementari (180°).',
    visualDegrees: 50,
    visualSecondDegrees: 130,
  },
  {
    id: 'q-perim-def',
    category: 'forme',
    categoryLabel: 'Perimetro e area',
    question: 'Che cosa indica il perimetro (2p) di un poligono?',
    options: [
      'La superficie interna in cm²',
      'La somma delle lunghezze di tutti i suoi lati in cm',
      'La misura della diagonale più lunga',
      'La somma dei suoi angoli interni',
    ],
    correctIndex: 1,
    explanation: 'Il perimetro è la lunghezza totale del contorno della figura, cioè la somma di tutti i suoi lati.',
  },
  {
    id: 'q-perim-quadrato',
    category: 'forme',
    categoryLabel: 'Perimetro e area',
    question: 'Un quadrato ha il lato di 6 cm. Quanto misura il suo perimetro?',
    options: ['12 cm', '18 cm', '24 cm', '36 cm'],
    correctIndex: 2,
    explanation: 'Il quadrato ha 4 lati tutti uguali, quindi 2p = l × 4 = 6 × 4 = 24 cm.',
  },
  {
    id: 'q-perim-rettangolo',
    category: 'forme',
    categoryLabel: 'Perimetro e area',
    question: 'Un rettangolo ha base 7 cm e altezza 3 cm. Quanto misura il suo perimetro?',
    options: ['10 cm', '20 cm', '21 cm', '42 cm'],
    correctIndex: 1,
    explanation: 'Per il rettangolo si calcola 2p = (b + h) × 2 = (7 + 3) × 2 = 10 × 2 = 20 cm.',
  },
  {
    id: 'q-perim-triangolo',
    category: 'forme',
    categoryLabel: 'Perimetro e area',
    question: 'Un triangolo ha i lati lunghi 5 cm, 6 cm e 4 cm. Quanto vale il perimetro?',
    options: ['10 cm', '15 cm', '20 cm', '30 cm'],
    correctIndex: 1,
    explanation: 'Il perimetro di un triangolo è la somma dei tre lati: 5 + 6 + 4 = 15 cm.',
  },
  {
    id: 'q-perim-rombo',
    category: 'forme',
    categoryLabel: 'Perimetro e area',
    question: 'Il perimetro di un rombo misura 32 cm. Quanto è lungo ciascun lato?',
    options: ['4 cm', '6 cm', '8 cm', '16 cm'],
    correctIndex: 2,
    explanation: 'Poiché il rombo ha 4 lati tutti uguali, dividiamo il perimetro per 4: 32 : 4 = 8 cm.',
  },
];

export function buildQuizRound(category: QuizCategory, count = 8): QuizQuestion[] {
  const pool =
    category === 'tutti'
      ? [...QUIZ_BANK]
      : QUIZ_BANK.filter((q) => q.category === category);

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}
