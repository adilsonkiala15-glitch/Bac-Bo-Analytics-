export interface UserSession {
  nome: string;
  email: string;
  role: 'admin' | 'user';
  telefone: string;
  estado: string;
  diasDeAcesso: number;
  dataExpiracao: string;
  ultimoAcesso?: string | null;
  currentSequence?: string;
}

export interface Prediction {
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
}

export interface HistoryRecord {
  id: string;
  userId: string;
  input: string;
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
  data: string;
  hora: string;
  timestamp: string;
  resultadoReal: 'PLAYER' | 'BANKER' | 'TIE' | null;
  winLoss: 'WIN' | 'LOSS' | null;
}

export interface UserStats {
  totalAnalyses: number;
  wins: number;
  losses: number;
  accuracy: number;
  diasRestantes: number;
  ultimoResultado: HistoryRecord | null;
  lastPredictions: HistoryRecord[];
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  expiredLicenses: number;
  totalAnalyses: number;
  totalWins: number;
  totalLosses: number;
  globalAccuracy: number;
}

export interface AdminLog {
  id: string;
  timestamp: string;
  action: string;
  adminEmail: string;
  details: string;
}
