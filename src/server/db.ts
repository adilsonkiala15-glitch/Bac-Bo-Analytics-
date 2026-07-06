import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export interface User {
  nome: string;
  email: string;
  password?: string;
  telefone: string;
  estado: 'Ativo' | 'Bloqueado' | 'Pendente';
  diasDeAcesso: number;
  dataCriacao: string;
  dataExpiracao: string;
  ultimoAcesso: string | null;
  role: 'admin' | 'user';
  currentSequence?: string; // Memory of rounds for incremental mode
  modelWeights?: Record<string, number>; // Dynamic self-learning engine weights
}

export interface AnalysisRecord {
  id: string;
  userId: string;
  input: string; // e.g. "P B B T P P B"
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
  data: string; // YYYY-MM-DD
  hora: string; // HH:MM:SS
  timestamp: string; // ISO
  resultadoReal: 'PLAYER' | 'BANKER' | 'TIE' | null;
  winLoss: 'WIN' | 'LOSS' | null;
  tempoAnaliseMs?: number; // duration of analysis
}

export interface AdminLog {
  id: string;
  timestamp: string;
  action: string;
  adminEmail: string;
  details: string;
}

export interface EngineState {
  status: 'Online' | 'Offline' | 'Recalibrando';
  consecutiveLosses: number;
  pauseStartTime: string | null;
  pauseEndTime: string | null;
  disabled: boolean;
  lastPrediction: string | null;
  lastWin: string | null;
  lastLoss: string | null;
}

export interface EngineEventLog {
  id: string;
  timestamp: string;
  action: 'PAUSE' | 'RESTART' | 'DISABLE' | 'ENABLE' | 'RECALIBRATE_MANUAL';
  horaPausa: string | null;
  horaReinicio: string | null;
  motivo: string;
  consecutiveLosses: number;
  whoTurnedOff: string | null;
  whoTurnedOn: string | null;
  adminResponsible: string | null;
}

export interface DbSchema {
  users: User[];
  history: AnalysisRecord[];
  logs: AdminLog[];
  engineState?: EngineState;
  engineLogs?: EngineEventLog[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Password helper functions
export function hashPassword(pwd: string): string {
  if (!pwd) return '';
  if (pwd.startsWith('$2a$') || pwd.startsWith('$2b$')) {
    return pwd; // Already hashed
  }
  return bcrypt.hashSync(pwd, 10);
}

export function comparePassword(pwd: string, hash: string): boolean {
  if (!pwd || !hash) return false;
  if (!hash.startsWith('$2a$') && !hash.startsWith('$2b$')) {
    return pwd === hash; // Fallback to plain text if needed, though they will be hashed
  }
  return bcrypt.compareSync(pwd, hash);
}

// Hardcoded admins
const ADMINS: User[] = [
  {
    nome: 'Eng. Menga',
    email: 'EngMenga@gmail.com',
    password: '73148861@Eng',
    telefone: '+351999999991',
    estado: 'Ativo',
    diasDeAcesso: 9999,
    dataCriacao: new Date().toISOString(),
    dataExpiracao: new Date(Date.now() + 9999 * 24 * 60 * 60 * 1000).toISOString(),
    ultimoAcesso: null,
    role: 'admin',
  },
  {
    nome: 'Eng. Cláudio',
    email: 'EngClaudio@gmail.com',
    password: '88617314@Eng',
    telefone: '+351999999992',
    estado: 'Ativo',
    diasDeAcesso: 9999,
    dataCriacao: new Date().toISOString(),
    dataExpiracao: new Date(Date.now() + 9999 * 24 * 60 * 60 * 1000).toISOString(),
    ultimoAcesso: null,
    role: 'admin',
  },
  {
    nome: 'Eng. Eduardo',
    email: 'EngEduardo@gmail.com',
    password: '73881461@Eng',
    telefone: '+351999999993',
    estado: 'Ativo',
    diasDeAcesso: 9999,
    dataCriacao: new Date().toISOString(),
    dataExpiracao: new Date(Date.now() + 9999 * 24 * 60 * 60 * 1000).toISOString(),
    ultimoAcesso: null,
    role: 'admin',
  },
];

export function initDb(): DbSchema {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  let db: DbSchema = { users: [], history: [], logs: [] };

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      db = JSON.parse(data);
    } catch (e) {
      console.error('Error reading DB, resetting...', e);
    }
  }

  // Ensure admins exist and have correct properties, hashed passwords, and names
  let updated = false;
  for (const admin of ADMINS) {
    const existingIndex = db.users.findIndex((u) => u.email.toLowerCase() === admin.email.toLowerCase());
    const hashedPwd = hashPassword(admin.password || '');
    
    if (existingIndex === -1) {
      db.users.push({
        ...admin,
        password: hashedPwd
      });
      updated = true;
    } else {
      const existing = db.users[existingIndex];
      // If admin exists but password isn't hashed, or state/name differs, update it
      if (existing.role !== 'admin' || !comparePassword(admin.password || '', existing.password || '') || !existing.nome) {
        db.users[existingIndex] = {
          ...existing,
          nome: admin.nome,
          role: 'admin',
          password: hashedPwd,
          estado: 'Ativo',
        };
        updated = true;
      }
    }
  }

  // Ensure any legacy users have hashed passwords and default learning weights/names
  db.users.forEach((u) => {
    if (u.password && !u.password.startsWith('$2a$') && !u.password.startsWith('$2b$')) {
      u.password = hashPassword(u.password);
      updated = true;
    }
    if (!u.nome) {
      u.nome = u.email.split('@')[0];
      updated = true;
    }
    if (!u.currentSequence) {
      u.currentSequence = '';
      updated = true;
    }
    if (!u.modelWeights) {
      u.modelWeights = {
        'Frequência Geral': 1.0,
        'Markov 1ª Ordem': 1.5,
        'Markov 2ª Ordem': 2.0,
        'Markov 3ª Ordem': 2.5,
        'Markov Variável': 2.0,
        'Teorema de Bayes': 2.5,
        'Transições de Estado': 1.2,
        'Tendência Exponencial': 1.8,
        'Análise de Streaks': 2.2,
        'Padrão Alternado': 2.5,
        'Média Móvel de Sinal': 1.0,
      };
      updated = true;
    }
  });

  // Ensure no unauthorized admin accounts exist
  const adminEmails = ADMINS.map(a => a.email.toLowerCase());
  db.users.forEach((u) => {
    if (u.role === 'admin' && !adminEmails.includes(u.email.toLowerCase())) {
      u.role = 'user';
      updated = true;
    }
  });

  if (!db.engineState) {
    db.engineState = {
      status: 'Online',
      consecutiveLosses: 0,
      pauseStartTime: null,
      pauseEndTime: null,
      disabled: false,
      lastPrediction: null,
      lastWin: null,
      lastLoss: null,
    };
    updated = true;
  }

  if (!db.engineLogs) {
    db.engineLogs = [];
    updated = true;
  }

  if (updated || !fs.existsSync(DB_FILE)) {
    saveDb(db);
  }

  return db;
}

export function checkEngineStateTransition(db: DbSchema): boolean {
  if (db.engineState && db.engineState.status === 'Recalibrando' && db.engineState.pauseEndTime) {
    if (new Date() >= new Date(db.engineState.pauseEndTime)) {
      db.engineState.status = 'Online';
      db.engineState.consecutiveLosses = 0;
      db.engineState.pauseStartTime = null;
      db.engineState.pauseEndTime = null;
      
      const restartLog: EngineEventLog = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toISOString(),
        action: 'RESTART',
        horaPausa: null,
        horaReinicio: new Date().toISOString(),
        motivo: 'Recuperação automática após 5 minutos de pausa de proteção',
        consecutiveLosses: 0,
        whoTurnedOff: null,
        whoTurnedOn: 'SISTEMA',
        adminResponsible: null,
      };
      
      db.engineLogs = db.engineLogs || [];
      db.engineLogs.push(restartLog);
      
      db.logs.push({
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toISOString(),
        action: 'Reativação Automática do Motor',
        adminEmail: 'SISTEMA',
        details: 'O motor estatístico concluiu a recalibração de 5 minutos e foi reativado com sucesso.',
      });
      return true; // Modified
    }
  }
  return false;
}

export function getDb(): DbSchema {
  const db = initDb();
  if (checkEngineStateTransition(db)) {
    saveDb(db);
  }
  return db;
}

export function saveDb(db: DbSchema): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export function checkExpiredLicenses(): void {
  const db = getDb();
  const now = new Date();
  let modified = false;

  db.users.forEach((user) => {
    if (user.role === 'user' && user.estado === 'Ativo') {
      const expDate = new Date(user.dataExpiracao);
      if (now > expDate) {
        user.estado = 'Bloqueado';
        modified = true;
        
        // Log this automatic action
        db.logs.push({
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          action: 'Bloqueio Automático (Licença Expirada)',
          adminEmail: 'SISTEMA',
          details: `Licença do utilizador ${user.email} expirou em ${user.dataExpiracao}.`,
        });
      }
    }
  });

  if (modified) {
    saveDb(db);
  }
}
