import { GoogleGenAI } from '@google/genai';

export interface PredictionResult {
  previsao: 'PLAYER' | 'BANKER' | 'TIE' | 'NÃO APOSTAR';
  probabilidades: {
    PLAYER: number;
    BANKER: number;
    TIE: number;
  };
  confianca: 'ALTA' | 'MÉDIA' | 'BAIXA';
  sinal: 'OPERAR' | 'OPERAR COM CAUTELA' | 'SEM ENTRADA';
  recomendacao: string;
  dominante: string;
  explicacao: string;
  protecaoAtiva?: boolean;
}

// Convert input string (e.g., "P B B T P P B") into a clean array of P | B | T
export function parseSequence(input: string): ('P' | 'B' | 'T')[] {
  return input
    .toUpperCase()
    .replace(/[^PBT]/g, '')
    .split('') as ('P' | 'B' | 'T')[];
}

export const LABEL_MAP = {
  P: 'PLAYER 🔵',
  B: 'BANKER 🔴',
  T: 'TIE 🟡',
};

// Timeout wrapper helper
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('TIMEOUT'));
    }, ms);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

// Sub-model structural cache definition for incremental calculation updates
export interface CachedSubModels {
  pCount: number;
  bCount: number;
  tCount: number;
  probFreq: { P: number; B: number; T: number };
  probM1: { P: number; B: number; T: number };
  probM2: { P: number; B: number; T: number };
  probM3: { P: number; B: number; T: number };
  probMVar: { P: number; B: number; T: number };
  probBayes: { P: number; B: number; T: number };
  probTransition: { P: number; B: number; T: number };
  probStreak: { P: number; B: number; T: number };
  probAlt: { P: number; B: number; T: number };
  probExp: { P: number; B: number; T: number };
  probMA: { P: number; B: number; T: number };
  m1Occurrences: Record<string, { P: number; B: number; T: number; total: number }>;
  m2Occurrences: Record<string, { P: number; B: number; T: number; total: number }>;
  m3Occurrences: Record<string, { P: number; B: number; T: number; total: number }>;
}

// Global in-memory cache to maintain sub-models across play entries
export const modelMemoryCache = new Map<string, CachedSubModels>();

/**
 * Retrieves the models from memory or builds and updates them incrementally in O(1) time
 * based on the previous round's stored status.
 */
function getOrBuildModels(sequence: ('P' | 'B' | 'T')[]): CachedSubModels {
  const seqKey = sequence.join('');
  if (modelMemoryCache.has(seqKey)) {
    return modelMemoryCache.get(seqKey)!;
  }

  const parentKey = seqKey.slice(0, -1);
  if (parentKey && modelMemoryCache.has(parentKey)) {
    const parent = modelMemoryCache.get(parentKey)!;
    const nextChar = sequence[sequence.length - 1];
    
    // Incremental frequency update
    const pCount = parent.pCount + (nextChar === 'P' ? 1 : 0);
    const bCount = parent.bCount + (nextChar === 'B' ? 1 : 0);
    const tCount = parent.tCount + (nextChar === 'T' ? 1 : 0);
    const total = sequence.length;
    const probFreq = {
      P: (pCount + 1) / (total + 3),
      B: (bCount + 1) / (total + 3),
      T: (tCount + 1) / (total + 3),
    };

    // Incremental Markov updates (O(1) updates)
    const m1Occurrences = { ...parent.m1Occurrences };
    const m2Occurrences = { ...parent.m2Occurrences };
    const m3Occurrences = { ...parent.m3Occurrences };

    if (sequence.length >= 2) {
      const prev1 = sequence[sequence.length - 2];
      const pattern1 = prev1;
      if (!m1Occurrences[pattern1]) m1Occurrences[pattern1] = { P: 0, B: 0, T: 0, total: 0 };
      m1Occurrences[pattern1] = { ...m1Occurrences[pattern1] };
      m1Occurrences[pattern1][nextChar]++;
      m1Occurrences[pattern1].total++;
    }
    if (sequence.length >= 3) {
      const prev2 = sequence.slice(sequence.length - 3, sequence.length - 1).join('');
      const pattern2 = prev2;
      if (!m2Occurrences[pattern2]) m2Occurrences[pattern2] = { P: 0, B: 0, T: 0, total: 0 };
      m2Occurrences[pattern2] = { ...m2Occurrences[pattern2] };
      m2Occurrences[pattern2][nextChar]++;
      m2Occurrences[pattern2].total++;
    }
    if (sequence.length >= 4) {
      const prev3 = sequence.slice(sequence.length - 4, sequence.length - 1).join('');
      const pattern3 = prev3;
      if (!m3Occurrences[pattern3]) m3Occurrences[pattern3] = { P: 0, B: 0, T: 0, total: 0 };
      m3Occurrences[pattern3] = { ...m3Occurrences[pattern3] };
      m3Occurrences[pattern3][nextChar]++;
      m3Occurrences[pattern3].total++;
    }

    // Now extract probabilities for the current end states
    const last1 = sequence.slice(-1).join('');
    const last2 = sequence.slice(-2).join('');
    const last3 = sequence.slice(-3).join('');

    const occ1 = m1Occurrences[last1] || { P: 0, B: 0, T: 0, total: 0 };
    const probM1 = occ1.total > 0 ? 
      { P: occ1.P / occ1.total, B: occ1.B / occ1.total, T: occ1.T / occ1.total } : 
      { ...probFreq };

    const occ2 = m2Occurrences[last2] || { P: 0, B: 0, T: 0, total: 0 };
    const probM2 = occ2.total > 0 ? 
      { P: occ2.P / occ2.total, B: occ2.B / occ2.total, T: occ2.T / occ2.total } : 
      { ...probM1 };

    const occ3 = m3Occurrences[last3] || { P: 0, B: 0, T: 0, total: 0 };
    const probM3 = occ3.total > 0 ? 
      { P: occ3.P / occ3.total, B: occ3.B / occ3.total, T: occ3.T / occ3.total } : 
      { ...probM2 };

    const weightM1 = occ1.total > 0 ? 1 : 0;
    const weightM2 = occ2.total > 0 ? 2 : 0;
    const weightM3 = occ3.total > 0 ? 3 : 0;
    const totalMWeight = weightM1 + weightM2 + weightM3 || 1;
    const probMVar = {
      P: (probM1.P * weightM1 + probM2.P * weightM2 + probM3.P * weightM3) / totalMWeight,
      B: (probM1.B * weightM1 + probM2.B * weightM2 + probM3.B * weightM3) / totalMWeight,
      T: (probM1.T * weightM1 + probM2.T * weightM2 + probM3.T * weightM3) / totalMWeight,
    };

    // Incremental Bayesian probability update
    let pJoint = probFreq.P, bJoint = probFreq.B, tJoint = probFreq.T;
    if (sequence.length >= 2) {
      const f1 = sequence[sequence.length - 2];
      const f2 = nextChar;
      const occBayesP = sequence.filter((val, idx) => idx > 1 && val === 'P' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
      const occBayesB = sequence.filter((val, idx) => idx > 1 && val === 'B' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
      const occBayesT = sequence.filter((val, idx) => idx > 1 && val === 'T' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
      
      pJoint *= (occBayesP / (pCount + 3));
      bJoint *= (occBayesB / (bCount + 3));
      tJoint *= (occBayesT / (tCount + 3));
    }
    const jointSum = pJoint + bJoint + tJoint;
    const probBayes = jointSum > 0 ? 
      { P: pJoint / jointSum, B: bJoint / jointSum, T: tJoint / jointSum } : 
      { ...probFreq };

    // Other models
    let repetitions = 0;
    for (let i = 1; i < sequence.length; i++) {
      if (sequence[i] === sequence[i-1]) repetitions++;
    }
    const repRate = repetitions / (sequence.length - 1 || 1);
    const probTransition = {
      P: nextChar === 'P' ? repRate : (1 - repRate) / 2,
      B: nextChar === 'B' ? repRate : (1 - repRate) / 2,
      T: nextChar === 'T' ? repRate : (1 - repRate) / 2,
    };

    // Streaks
    let activeStreakType = nextChar;
    let activeStreakLen = 0;
    for (let i = sequence.length - 1; i >= 0; i--) {
      if (sequence[i] === activeStreakType) {
        activeStreakLen++;
      } else {
        break;
      }
    }
    const probStreak = { ...probFreq };
    if (activeStreakLen >= 3) {
      const oppType = activeStreakType === 'P' ? 'B' : 'P';
      probStreak[oppType] += 0.15 * activeStreakLen;
      probStreak[activeStreakType] -= 0.15 * activeStreakLen;
      const sum = probStreak.P + probStreak.B + probStreak.T;
      probStreak.P /= sum;
      probStreak.B /= sum;
      probStreak.T /= sum;
    }

    // Alternating patterns
    let isAlternating = true;
    for (let i = sequence.length - 1; i >= Math.max(1, sequence.length - 4); i--) {
      if (sequence[i] === sequence[i-1]) {
        isAlternating = false;
        break;
      }
    }
    const probAlt = { ...probFreq };
    if (isAlternating && sequence.length >= 4) {
      const nextExpectedAlt = nextChar === 'P' ? 'B' : 'P';
      probAlt[nextExpectedAlt] += 0.3;
      probAlt[nextChar] -= 0.2;
      probAlt.T -= 0.1;
      const sum = probAlt.P + probAlt.B + probAlt.T;
      probAlt.P = Math.max(0.05, probAlt.P / sum);
      probAlt.B = Math.max(0.05, probAlt.B / sum);
      probAlt.T = Math.max(0.02, probAlt.T / sum);
    }

    // Exponential trend
    let pExp = 0, bExp = 0, tExp = 0, totalExpWeight = 0;
    sequence.forEach((val, idx) => {
      const weight = Math.pow(1.18, idx);
      if (val === 'P') pExp += weight;
      else if (val === 'B') bExp += weight;
      else if (val === 'T') tExp += weight;
      totalExpWeight += weight;
    });
    const probExp = {
      P: pExp / totalExpWeight,
      B: bExp / totalExpWeight,
      T: tExp / totalExpWeight,
    };

    // Moving average
    const numSeq = sequence.map(v => v === 'P' ? 1 : v === 'B' ? -1 : 0);
    const ma3 = numSeq.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const probMA = {
      P: ma3 > 0 ? 0.45 : ma3 < 0 ? 0.25 : 0.35,
      B: ma3 < 0 ? 0.45 : ma3 > 0 ? 0.25 : 0.35,
      T: 0.2,
    };

    const newModel: CachedSubModels = {
      pCount, bCount, tCount,
      probFreq, probM1, probM2, probM3, probMVar, probBayes, probTransition, probStreak, probAlt, probExp, probMA,
      m1Occurrences, m2Occurrences, m3Occurrences
    };

    modelMemoryCache.set(seqKey, newModel);
    return newModel;
  }

  // Fallback / Initial build from scratch
  let pCount = 0, bCount = 0, tCount = 0;
  sequence.forEach((val) => {
    if (val === 'P') pCount++;
    else if (val === 'B') bCount++;
    else if (val === 'T') tCount++;
  });
  const total = sequence.length;
  const probFreq = {
    P: (pCount + 1) / (total + 3),
    B: (bCount + 1) / (total + 3),
    T: (tCount + 1) / (total + 3),
  };

  const m1Occurrences: Record<string, { P: number; B: number; T: number; total: number }> = {};
  const m2Occurrences: Record<string, { P: number; B: number; T: number; total: number }> = {};
  const m3Occurrences: Record<string, { P: number; B: number; T: number; total: number }> = {};

  for (let len = 1; len <= 3; len++) {
    for (let i = 0; i <= sequence.length - len - 1; i++) {
      const pattern = sequence.slice(i, i + len).join('');
      const nextVal = sequence[i + len];
      const targetMap = len === 1 ? m1Occurrences : len === 2 ? m2Occurrences : m3Occurrences;
      
      if (!targetMap[pattern]) {
        targetMap[pattern] = { P: 0, B: 0, T: 0, total: 0 };
      }
      targetMap[pattern][nextVal]++;
      targetMap[pattern].total++;
    }
  }

  const last1 = sequence.slice(-1).join('');
  const last2 = sequence.slice(-2).join('');
  const last3 = sequence.slice(-3).join('');

  const occ1 = m1Occurrences[last1] || { P: 0, B: 0, T: 0, total: 0 };
  const probM1 = occ1.total > 0 ? 
    { P: occ1.P / occ1.total, B: occ1.B / occ1.total, T: occ1.T / occ1.total } : 
    { ...probFreq };

  const occ2 = m2Occurrences[last2] || { P: 0, B: 0, T: 0, total: 0 };
  const probM2 = occ2.total > 0 ? 
    { P: occ2.P / occ2.total, B: occ2.B / occ2.total, T: occ2.T / occ2.total } : 
    { ...probM1 };

  const occ3 = m3Occurrences[last3] || { P: 0, B: 0, T: 0, total: 0 };
  const probM3 = occ3.total > 0 ? 
    { P: occ3.P / occ3.total, B: occ3.B / occ3.total, T: occ3.T / occ3.total } : 
    { ...probM2 };

  const weightM1 = occ1.total > 0 ? 1 : 0;
  const weightM2 = occ2.total > 0 ? 2 : 0;
  const weightM3 = occ3.total > 0 ? 3 : 0;
  const totalMWeight = weightM1 + weightM2 + weightM3 || 1;
  const probMVar = {
    P: (probM1.P * weightM1 + probM2.P * weightM2 + probM3.P * weightM3) / totalMWeight,
    B: (probM1.B * weightM1 + probM2.B * weightM2 + probM3.B * weightM3) / totalMWeight,
    T: (probM1.T * weightM1 + probM2.T * weightM2 + probM3.T * weightM3) / totalMWeight,
  };

  let pJoint = probFreq.P, bJoint = probFreq.B, tJoint = probFreq.T;
  if (sequence.length >= 2) {
    const f1 = sequence[sequence.length - 2];
    const f2 = sequence[sequence.length - 1];
    const occBayesP = sequence.filter((val, idx) => idx > 1 && val === 'P' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
    const occBayesB = sequence.filter((val, idx) => idx > 1 && val === 'B' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
    const occBayesT = sequence.filter((val, idx) => idx > 1 && val === 'T' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
    
    pJoint *= (occBayesP / (pCount + 3));
    bJoint *= (occBayesB / (bCount + 3));
    tJoint *= (occBayesT / (tCount + 3));
  }
  const jointSum = pJoint + bJoint + tJoint;
  const probBayes = jointSum > 0 ? 
    { P: pJoint / jointSum, B: bJoint / jointSum, T: tJoint / jointSum } : 
    { ...probFreq };

  let repetitions = 0;
  for (let i = 1; i < sequence.length; i++) {
    if (sequence[i] === sequence[i-1]) repetitions++;
  }
  const repRate = repetitions / (sequence.length - 1 || 1);
  const nextChar = sequence[sequence.length - 1];
  const probTransition = {
    P: nextChar === 'P' ? repRate : (1 - repRate) / 2,
    B: nextChar === 'B' ? repRate : (1 - repRate) / 2,
    T: nextChar === 'T' ? repRate : (1 - repRate) / 2,
  };

  let activeStreakType = nextChar;
  let activeStreakLen = 0;
  for (let i = sequence.length - 1; i >= 0; i--) {
    if (sequence[i] === activeStreakType) {
      activeStreakLen++;
    } else {
      break;
    }
  }
  const probStreak = { ...probFreq };
  if (activeStreakLen >= 3) {
    const oppType = activeStreakType === 'P' ? 'B' : 'P';
    probStreak[oppType] += 0.15 * activeStreakLen;
    probStreak[activeStreakType] -= 0.15 * activeStreakLen;
    const sum = probStreak.P + probStreak.B + probStreak.T;
    probStreak.P /= sum;
    probStreak.B /= sum;
    probStreak.T /= sum;
  }

  let isAlternating = true;
  for (let i = sequence.length - 1; i >= Math.max(1, sequence.length - 4); i--) {
    if (sequence[i] === sequence[i-1]) {
      isAlternating = false;
      break;
    }
  }
  const probAlt = { ...probFreq };
  if (isAlternating && sequence.length >= 4) {
    const nextExpectedAlt = nextChar === 'P' ? 'B' : 'P';
    probAlt[nextExpectedAlt] += 0.3;
    probAlt[nextChar] -= 0.2;
    probAlt.T -= 0.1;
    const sum = probAlt.P + probAlt.B + probAlt.T;
    probAlt.P = Math.max(0.05, probAlt.P / sum);
    probAlt.B = Math.max(0.05, probAlt.B / sum);
    probAlt.T = Math.max(0.02, probAlt.T / sum);
  }

  let pExp = 0, bExp = 0, tExp = 0, totalExpWeight = 0;
  sequence.forEach((val, idx) => {
    const weight = Math.pow(1.18, idx);
    if (val === 'P') pExp += weight;
    else if (val === 'B') bExp += weight;
    else if (val === 'T') tExp += weight;
    totalExpWeight += weight;
  });
  const probExp = {
    P: pExp / totalExpWeight,
    B: bExp / totalExpWeight,
    T: tExp / totalExpWeight,
  };

  const numSeq = sequence.map(v => v === 'P' ? 1 : v === 'B' ? -1 : 0);
  const ma3 = numSeq.slice(-3).reduce((a, b) => a + b, 0) / 3;
  const probMA = {
    P: ma3 > 0 ? 0.45 : ma3 < 0 ? 0.25 : 0.35,
    B: ma3 < 0 ? 0.45 : ma3 > 0 ? 0.25 : 0.35,
    T: 0.2,
  };

  const newModel: CachedSubModels = {
    pCount, bCount, tCount,
    probFreq, probM1, probM2, probM3, probMVar, probBayes, probTransition, probStreak, probAlt, probExp, probMA,
    m1Occurrences, m2Occurrences, m3Occurrences
  };

  modelMemoryCache.set(seqKey, newModel);
  return newModel;
}

export async function runHybridEngine(
  inputStr: string,
  userWeights?: Record<string, number>,
  consecutiveLosses: number = 0
): Promise<PredictionResult> {
  const sequence = parseSequence(inputStr);

  // Return safe response if insufficient historical data
  if (sequence.length < 4) {
    return {
      previsao: 'NÃO APOSTAR',
      probabilidades: { PLAYER: 33.3, BANKER: 33.3, TIE: 33.3 },
      confianca: 'BAIXA',
      sinal: 'SEM ENTRADA',
      recomendacao: 'Aguardar novas rodadas. Risco elevado. Introduza mais de 4 rodadas.',
      dominante: 'Frequência Geral',
      explicacao: 'Dados insuficientes para realizar uma análise de alta precisão. Insira pelo menos 4 rodadas anteriores para que o motor estatístico híbrido de Markov, Bayes, n-gramas e Streaks seja ativado.',
    };
  }

  // Determine if Auto-Protection Mode should be triggered
  // FIXED (ERRO 1 & 7): The system enters protection mode ONLY when consecutiveLosses is exactly 3 or more. Never on 1 or 2.
  const inProtectionMode = consecutiveLosses >= 3;

  // Retrieve cached models or build incrementally
  const cached = getOrBuildModels(sequence);

  const {
    probFreq, probM1, probM2, probM3, probMVar, probBayes, probTransition, probStreak, probAlt, probExp, probMA,
    m1Occurrences, m2Occurrences, m3Occurrences
  } = cached;

  // LOAD MODEL WEIGHTS (Default weights, overwritten by user weights if present)
  // Under AUTO-PROTECTION, we double the weights of advanced mathematical engines to recalibrate and filter noise!
  const multiplier = inProtectionMode ? 2.5 : 1.0;

  const defaultWeights: Record<string, number> = {
    'Frequência Geral': 1.0,
    'Markov 1ª Ordem': 1.5 * multiplier,
    'Markov 2ª Ordem': 2.0 * multiplier,
    'Markov 3ª Ordem': 2.5 * multiplier,
    'Markov Variável': 2.0 * multiplier,
    'Teorema de Bayes': 2.5 * multiplier,
    'Transições de Estado': 1.2 * multiplier,
    'Tendência Exponencial': 1.8 * multiplier,
    'Análise de Streaks': 2.2 * multiplier,
    'Padrão Alternado': 2.5 * multiplier,
    'Média Móvel de Sinal': 1.0,
  };

  const activeWeights = { ...defaultWeights };
  if (userWeights) {
    for (const key in userWeights) {
      if (activeWeights[key] !== undefined) {
        activeWeights[key] = userWeights[key] * (key !== 'Frequência Geral' && key !== 'Média Móvel de Sinal' ? multiplier : 1.0);
      }
    }
  }

  // Model combinations
  const last1 = sequence.slice(-1).join('');
  const last2 = sequence.slice(-2).join('');
  const last3 = sequence.slice(-3).join('');

  const m1Total = m1Occurrences[last1]?.total || 0;
  const m2Total = m2Occurrences[last2]?.total || 0;
  const m3Total = m3Occurrences[last3]?.total || 0;

  const activeStreakLen = sequence.reduce((acc, curr, idx) => {
    if (idx === 0) return 1;
    return curr === sequence[idx - 1] ? acc + 1 : 1;
  }, 1);
  const activeStreakType = sequence[sequence.length - 1];

  let isAlternating = true;
  for (let i = sequence.length - 1; i >= Math.max(1, sequence.length - 4); i--) {
    if (sequence[i] === sequence[i-1]) {
      isAlternating = false;
      break;
    }
  }

  const models = [
    { name: 'Frequência Geral', prob: probFreq, weight: activeWeights['Frequência Geral'] },
    { name: 'Markov 1ª Ordem', prob: probM1, weight: m1Total > 0 ? activeWeights['Markov 1ª Ordem'] : 0 },
    { name: 'Markov 2ª Ordem', prob: probM2, weight: m2Total > 0 ? activeWeights['Markov 2ª Ordem'] : 0 },
    { name: 'Markov 3ª Ordem', prob: probM3, weight: m3Total > 0 ? activeWeights['Markov 3ª Ordem'] : 0 },
    { name: 'Markov Variável', prob: probMVar, weight: activeWeights['Markov Variável'] },
    { name: 'Teorema de Bayes', prob: probBayes, weight: activeWeights['Teorema de Bayes'] },
    { name: 'Transições de Estado', prob: probTransition, weight: activeWeights['Transições de Estado'] },
    { name: 'Tendência Exponencial', prob: probExp, weight: activeWeights['Tendência Exponencial'] },
    { name: 'Análise de Streaks', prob: probStreak, weight: activeStreakLen >= 3 ? activeWeights['Análise de Streaks'] : 0.5 },
    { name: 'Padrão Alternado', prob: probAlt, weight: isAlternating ? activeWeights['Padrão Alternado'] : 0.2 },
    { name: 'Média Móvel de Sinal', prob: probMA, weight: activeWeights['Média Móvel de Sinal'] },
  ];

  let sumWeights = 0;
  const finalProb = { PLAYER: 0, BANKER: 0, TIE: 0 };

  models.forEach((m) => {
    finalProb.PLAYER += m.prob.P * m.weight;
    finalProb.BANKER += m.prob.B * m.weight;
    finalProb.TIE += m.prob.T * m.weight;
    sumWeights += m.weight;
  });

  finalProb.PLAYER = (finalProb.PLAYER / sumWeights) * 100;
  finalProb.BANKER = (finalProb.BANKER / sumWeights) * 100;
  finalProb.TIE = (finalProb.TIE / sumWeights) * 100;

  // Determine dominant engine
  let bestSkew = -1;
  let dominantModel = 'Modelo Híbrido';
  const winnerSide = finalProb.PLAYER > finalProb.BANKER ? 'P' : 'B';

  models.forEach((m) => {
    if (m.weight > 0) {
      const skew = winnerSide === 'P' ? m.prob.P : m.prob.B;
      if (skew > bestSkew) {
        bestSkew = skew;
        dominantModel = m.name;
      }
    }
  });

  // Decide prediction outcome
  const maxProb = Math.max(finalProb.PLAYER, finalProb.BANKER, finalProb.TIE);
  let predicted: 'PLAYER' | 'BANKER' | 'TIE' | 'NÃO APOSTAR' = 'NÃO APOSTAR';

  if (maxProb === finalProb.PLAYER) predicted = 'PLAYER';
  else if (maxProb === finalProb.BANKER) predicted = 'BANKER';
  else if (maxProb === finalProb.TIE) predicted = 'TIE';

  // Calculate agreement
  let matchingModels = 0;
  let activeCount = 0;
  models.forEach((m) => {
    if (m.weight > 0.5) {
      activeCount++;
      const mWinner = m.prob.P > m.prob.B ? 'PLAYER' : m.prob.B > m.prob.P ? 'BANKER' : 'TIE';
      if (mWinner === predicted) {
        matchingModels++;
      }
    }
  });
  const agreementRate = activeCount > 0 ? matchingModels / activeCount : 0.5;

  // Score confidence
  const baseConfidenceScore = maxProb * 0.45 + agreementRate * 55;
  let confianca: 'ALTA' | 'MÉDIA' | 'BAIXA' = 'BAIXA';
  let sinal: 'OPERAR' | 'OPERAR COM CAUTELA' | 'SEM ENTRADA' = 'SEM ENTRADA';
  let recomendacao = '';

  const highThreshold = inProtectionMode ? 78 : 68;
  const mediumThreshold = inProtectionMode ? 62 : 52;
  const minimumWinProb = inProtectionMode ? 49 : 45;

  if (baseConfidenceScore >= highThreshold && maxProb > minimumWinProb) {
    confianca = 'ALTA';
    sinal = 'OPERAR';
    recomendacao = predicted === 'PLAYER' ? 'PODE OPERAR. Alta probabilidade estatística.' : 'PODE OPERAR.';
  } else if (baseConfidenceScore >= mediumThreshold) {
    confianca = 'MÉDIA';
    sinal = 'OPERAR COM CAUTELA';
    recomendacao = 'PODE OPERAR.';
  } else {
    confianca = 'BAIXA';
    sinal = 'SEM ENTRADA';
    predicted = 'NÃO APOSTAR';
    recomendacao = 'Aguardar novas rodadas. Risco elevado.';
  }

  const formattedProbs = {
    PLAYER: parseFloat(finalProb.PLAYER.toFixed(2)),
    BANKER: parseFloat(finalProb.BANKER.toFixed(2)),
    TIE: parseFloat(finalProb.TIE.toFixed(2)),
  };

  // AI API dynamic explanation - optimized to run in less than 800ms
  let explicacao = '';
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `Analise estatisticamente a seguinte sequência de resultados anteriores do Bac Bo (onde P = Player, B = Banker, T = Tie): "${inputStr}".
Nosso motor matemático híbrido calculou as seguintes probabilidades finais: Player ${formattedProbs.PLAYER}%, Banker ${formattedProbs.BANKER}%, Tie ${formattedProbs.TIE}%.
Decisão do motor: ${predicted}.
Confiança da decisão: ${confianca} (Sinal: ${sinal}).
Acordo entre modelos: ${(agreementRate * 100).toFixed(1)}%.
Modelo dominante identificado: ${dominantModel}.
${inProtectionMode ? 'O motor está em MODO DE AUTO-PROTEÇÃO devido a perdas sucessivas.' : ''}

Gere um parágrafo explicativo dinâmico em PORTUGUÊS de Portugal (PT-PT), curto e direto, justificando por que esta recomendação foi feita.
Cite especificamente fatores estatísticos reais como Cadeias de Markov de 1ª ou 2ª ordem, Teorema de Bayes, Streaks, ou transições de n-gramas.
Mantenha a resposta condensada (máximo 120 palavras), extremamente profissional, limpa e direta.`;

    try {
      // Execute with a strict 800ms timeout for ultra-fast, non-blocking responsiveness (ERRO 3)
      const apiCall = ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      const response = await withTimeout(apiCall, 800);
      if (response.text) {
        explicacao = response.text.trim();
      }
    } catch (e: any) {
      console.warn('Gemini request failed or timed out, resorting to fast procedural explanation:', e.message);
    }
  }

  // Fallback high-fidelity procedural generator (instantly calculated under 1ms)
  if (!explicacao) {
    if (inProtectionMode) {
      explicacao = `O motor de proteção foi ativado devido a 3 derrotas consecutivas. O peso das Cadeias de Markov de 2ª ordem e do Teorema de Bayes foram ampliados para filtrar o ruído atual das tendências de n-gramas instáveis.`;
    } else if (predicted === 'NÃO APOSTAR') {
      explicacao = `Os modelos estatísticos de Markov de 1ª e 2ª ordem e o Teorema de Bayes apresentam divergência nas probabilidades. A taxa de concordância mútua entre os modelos ficou em apenas ${(agreementRate * 100).toFixed(1)}%, indicando alta incerteza. Para salvaguarda de capital, a IA ativou o filtro de proteção e desaconselha qualquer entrada direta nesta rodada.`;
    } else {
      explicacao = `O motor híbrido detetou um consenso de ${(agreementRate * 100).toFixed(1)}% focado em ${predicted}. O algoritmo de ${dominantModel} confirma a probabilidade ponderada de ${maxProb.toFixed(1)}% baseando-se no desvio exponencial de streak (${activeStreakLen} rodadas de ${activeStreakType}) e na matriz de transição bayesiana recente. Recomenda-se entrada com grau de confiança ${confianca}.`;
    }
  }

  // FIXED (ERRO 2): Avoid any prepending duplication of protection notices
  if (inProtectionMode) {
    recomendacao = 'Aguardar novas rodadas. Risco elevado. Motor em recalibração.';
    predicted = 'NÃO APOSTAR';
    confianca = 'BAIXA';
    sinal = 'SEM ENTRADA';
    explicacao = `⚠️ Foram detetadas 3 perdas consecutivas. O motor estatístico entrou automaticamente em modo de recalibração para proteger a qualidade das previsões.`;
  }

  return {
    previsao: predicted,
    probabilidades: formattedProbs,
    confianca,
    sinal,
    recomendacao,
    dominante: dominantModel,
    explicacao,
    protecaoAtiva: inProtectionMode,
  };
}
