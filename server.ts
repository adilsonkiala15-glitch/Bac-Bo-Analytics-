import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { 
  getDb, 
  saveDb, 
  initDb, 
  checkExpiredLicenses, 
  User, 
  AnalysisRecord, 
  AdminLog,
  hashPassword,
  comparePassword
} from './src/server/db.ts';
import { runHybridEngine, parseSequence, PredictionResult } from './src/server/engine.ts';

const app = express();
const PORT = 3000;

// Use a secure fallback or environment token secret
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

// Initialize local database on boot
initDb();

// Run license checker periodically on boot (every 5 minutes)
checkExpiredLicenses();
const licenseInterval = setInterval(() => {
  try {
    checkExpiredLicenses();
  } catch (err) {
    console.error('Error running license checker:', err);
  }
}, 5 * 60 * 1000);

app.use(express.json());

// Token helpers (JWT-like using native node crypto)
function generateToken(payload: { email: string; role: 'admin' | 'user' }): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payloadStr = Buffer.from(JSON.stringify({ 
    ...payload, 
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 1 day expiry
  })).toString('base64url');
  
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payloadStr}`)
    .digest('base64url');
    
  return `${header}.${payloadStr}.${signature}`;
}

function verifyToken(token: string): { email: string; role: 'admin' | 'user' } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const [header, payload, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${payload}`)
      .digest('base64url');
      
    if (signature !== expectedSignature) return null;
    
    const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (decodedPayload.exp && decodedPayload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Expired token
    }
    
    return { email: decodedPayload.email, role: decodedPayload.role };
  } catch (e) {
    return null;
  }
}

// Authentication Middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'Token não fornecido.' });
  
  const verified = verifyToken(token);
  if (!verified) return res.status(403).json({ error: 'Sessão inválida ou expirada.' });
  
  req.user = verified;
  next();
}

function requireAdmin(req: any, res: any, next: any) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso restrito a administradores.' });
  }
  next();
}

// Evaluate each component engine individually to determine which models got it right
function evaluateIndividualModels(sequenceStr: string, actualResult: 'PLAYER' | 'BANKER' | 'TIE'): Record<string, boolean> {
  const sequence = parseSequence(sequenceStr);
  if (sequence.length < 4) return {};

  // Re-calculate individual model probs:
  let pCount = 0, bCount = 0, tCount = 0;
  sequence.forEach((val) => {
    if (val === 'P') pCount++;
    else if (val === 'B') bCount++;
    else if (val === 'T') tCount++;
  });
  const total = sequence.length;
  const probFreq = { P: (pCount + 1) / (total + 3), B: (bCount + 1) / (total + 3), T: (tCount + 1) / (total + 3) };

  const findNext = (pattern: ('P' | 'B' | 'T')[]) => {
    let p = 0, b = 0, t = 0, tot = 0;
    const len = pattern.length;
    for (let i = 0; i <= sequence.length - len - 1; i++) {
      let match = true;
      for (let j = 0; j < len; j++) {
        if (sequence[i + j] !== pattern[j]) { match = false; break; }
      }
      if (match) {
        const next = sequence[i + len];
        if (next === 'P') p++; else if (next === 'B') b++; else if (next === 'T') t++;
        tot++;
      }
    }
    return { P: p, B: b, T: t, total: tot };
  };

  const last1 = sequence.slice(-1);
  const last2 = sequence.slice(-2);
  const last3 = sequence.slice(-3);

  // Markovs
  const m1 = findNext(last1);
  const probM1 = m1.total > 0 ? { P: m1.P / m1.total, B: m1.B / m1.total, T: m1.T / m1.total } : probFreq;
  const m2 = findNext(last2);
  const probM2 = m2.total > 0 ? { P: m2.P / m2.total, B: m2.B / m2.total, T: m2.T / m2.total } : probM1;
  const m3 = findNext(last3);
  const probM3 = m3.total > 0 ? { P: m3.P / m3.total, B: m3.B / m3.total, T: m3.T / m3.total } : probM2;

  const w1 = m1.total > 0 ? 1 : 0;
  const w2 = m2.total > 0 ? 2 : 0;
  const w3 = m3.total > 0 ? 3 : 0;
  const tw = w1 + w2 + w3 || 1;
  const probMVar = { P: (probM1.P * w1 + probM2.P * w2 + probM3.P * w3) / tw, B: (probM1.B * w1 + probM2.B * w2 + probM3.B * w3) / tw, T: (probM1.T * w1 + probM2.T * w2 + probM3.T * w3) / tw };

  // Bayes
  let pJoint = probFreq.P, bJoint = probFreq.B, tJoint = probFreq.T;
  if (last2.length >= 2) {
    const f1 = last2[0], f2 = last2[1];
    const pGivenP = sequence.filter((val, idx) => idx > 1 && val === 'P' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
    const bGivenB = sequence.filter((val, idx) => idx > 1 && val === 'B' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
    const tGivenT = sequence.filter((val, idx) => idx > 1 && val === 'T' && sequence[idx-2] === f1 && sequence[idx-1] === f2).length + 1;
    pJoint *= (pGivenP / (pCount + 3));
    bJoint *= (bGivenB / (bCount + 3));
    tJoint *= (tGivenT / (tCount + 3));
  }
  const jointSum = pJoint + bJoint + tJoint;
  const probBayes = jointSum > 0 ? { P: pJoint / jointSum, B: bJoint / jointSum, T: tJoint / jointSum } : probFreq;

  // Transitions
  let repetitions = 0;
  for (let i = 1; i < sequence.length; i++) { if (sequence[i] === sequence[i-1]) repetitions++; }
  const repRate = repetitions / (sequence.length - 1 || 1);
  const lastVal = sequence[sequence.length - 1];
  const probTransition = { P: lastVal === 'P' ? repRate : (1 - repRate) / 2, B: lastVal === 'B' ? repRate : (1 - repRate) / 2, T: lastVal === 'T' ? repRate : (1 - repRate) / 2 };

  // Streaks
  let streakType = sequence[sequence.length - 1], streakLen = 0;
  for (let i = sequence.length - 1; i >= 0; i--) { if (sequence[i] === streakType) streakLen++; else break; }
  const probStreak = { ...probFreq };
  if (streakLen >= 3) {
    const oppType = streakType === 'P' ? 'B' : 'P';
    probStreak[oppType] += 0.15 * streakLen;
    probStreak[streakType] -= 0.15 * streakLen;
    const sum = probStreak.P + probStreak.B + probStreak.T;
    probStreak.P /= sum; probStreak.B /= sum; probStreak.T /= sum;
  }

  // Alternating
  let isAlt = true;
  for (let i = sequence.length - 1; i >= Math.max(1, sequence.length - 4); i--) { if (sequence[i] === sequence[i-1]) { isAlt = false; break; } }
  const probAlt = { ...probFreq };
  if (isAlt && sequence.length >= 4) {
    const nextExpectedAlt = sequence[sequence.length - 1] === 'P' ? 'B' : 'P';
    probAlt[nextExpectedAlt] += 0.3; probAlt[sequence[sequence.length - 1]] -= 0.2; probAlt.T -= 0.1;
    const sum = probAlt.P + probAlt.B + probAlt.T;
    probAlt.P = Math.max(0.05, probAlt.P / sum); probAlt.B = Math.max(0.05, probAlt.B / sum); probAlt.T = Math.max(0.02, probAlt.T / sum);
  }

  // Exponential
  let pExp = 0, bExp = 0, tExp = 0, totalExpWeight = 0;
  sequence.forEach((val, idx) => {
    const weight = Math.pow(1.18, idx);
    if (val === 'P') pExp += weight; else if (val === 'B') bExp += weight; else if (val === 'T') tExp += weight;
    totalExpWeight += weight;
  });
  const probExp = { P: pExp / totalExpWeight, B: bExp / totalExpWeight, T: tExp / totalExpWeight };

  // MA
  const numSeq = sequence.map(v => v === 'P' ? 1 : v === 'B' ? -1 : 0);
  const ma3 = numSeq.slice(-3).reduce((a, b) => a + b, 0) / 3;
  const probMA = { P: ma3 > 0 ? 0.45 : ma3 < 0 ? 0.25 : 0.35, B: ma3 < 0 ? 0.45 : ma3 > 0 ? 0.25 : 0.35, T: 0.2 };

  const outcomes: Record<string, boolean> = {};
  const evaluate = (name: string, p: { P: number; B: number; T: number }) => {
    const bestChar = p.P > p.B && p.P > p.T ? 'PLAYER' : p.B > p.P && p.B > p.T ? 'BANKER' : 'TIE';
    outcomes[name] = bestChar === actualResult;
  };

  evaluate('Frequência Geral', probFreq);
  evaluate('Markov 1ª Ordem', probM1);
  evaluate('Markov 2ª Ordem', probM2);
  evaluate('Markov 3ª Ordem', probM3);
  evaluate('Markov Variável', probMVar);
  evaluate('Teorema de Bayes', probBayes);
  evaluate('Transições de Estado', probTransition);
  evaluate('Tendência Exponencial', probExp);
  evaluate('Análise de Streaks', probStreak);
  evaluate('Padrão Alternado', probAlt);
  evaluate('Média Móvel de Sinal', probMA);

  return outcomes;
}

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
  }

  // Reload DB to get fresh values
  const db = getDb();
  
  // Clean licenses as a backup
  checkExpiredLicenses();
  
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  // Verify password using safe hashed compare
  if (!user || !user.password || !comparePassword(password, user.password)) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  if (user.estado === 'Bloqueado') {
    const isLicenseExpired = user.role === 'user' && new Date() > new Date(user.dataExpiracao);
    if (isLicenseExpired) {
      return res.status(403).json({ error: 'A sua licença expirou. Contacte um administrador.' });
    }
    return res.status(403).json({ error: 'A sua conta está bloqueada ou suspensa.' });
  }

  if (user.estado === 'Pendente') {
    return res.status(403).json({ error: 'A sua conta está pendente de ativação.' });
  }

  // Update last login timestamp
  user.ultimoAcesso = new Date().toISOString();
  saveDb(db);

  const token = generateToken({ email: user.email, role: user.role });
  
  res.json({
    token,
    user: {
      nome: user.nome,
      email: user.email,
      role: user.role,
      telefone: user.telefone,
      estado: user.estado,
      diasDeAcesso: user.diasDeAcesso,
      dataExpiracao: user.dataExpiracao,
      currentSequence: user.currentSequence || '',
    }
  });
});

app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  const db = getDb();
  const user = db.users.find(u => u.email.toLowerCase() === req.user.email.toLowerCase());
  
  if (!user) {
    return res.status(404).json({ error: 'Utilizador não encontrado.' });
  }

  res.json({
    nome: user.nome,
    email: user.email,
    role: user.role,
    telefone: user.telefone,
    estado: user.estado,
    diasDeAcesso: user.diasDeAcesso,
    dataExpiracao: user.dataExpiracao,
    ultimoAcesso: user.ultimoAcesso,
    currentSequence: user.currentSequence || '',
  });
});

// ==========================================
// 2. ADMIN USER MANAGEMENT (CRUD)
// ==========================================

// List users (excluding private hashed passwords for extra security)
app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
  const db = getDb();
  const cleanUsers = db.users.map(({ password, ...u }) => u);
  res.json(cleanUsers);
});

// Create user
app.post('/api/admin/users', authenticateToken, requireAdmin, (req: any, res) => {
  const { nome, email, password, telefone, diasDeAcesso, estado } = req.body;
  
  if (!nome || !email || !password || !telefone || diasDeAcesso === undefined || !estado) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  const db = getDb();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'Já existe um utilizador registado com este email.' });
  }

  const creationDate = new Date();
  const expirationDate = new Date(creationDate.getTime() + Number(diasDeAcesso) * 24 * 60 * 60 * 1000);

  // Securely hash the password of the new user
  const securePassword = hashPassword(password);

  const newUser: User = {
    nome: nome.trim(),
    email: email.trim().toLowerCase(),
    password: securePassword,
    telefone: telefone.trim(),
    estado: estado,
    diasDeAcesso: Number(diasDeAcesso),
    dataCriacao: creationDate.toISOString(),
    dataExpiracao: expirationDate.toISOString(),
    ultimoAcesso: null,
    role: 'user',
    currentSequence: '',
    modelWeights: {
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
    }
  };

  db.users.push(newUser);

  // Create administrative activity log
  db.logs.push({
    id: Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
    action: 'Criar Utilizador',
    adminEmail: req.user.email,
    details: `Criada conta para ${nome} (${email}) com ${diasDeAcesso} dias de licença.`,
  });

  saveDb(db);
  res.status(201).json({ message: 'Utilizador criado com sucesso.', user: { nome, email, diasDeAcesso, dataExpiracao: expirationDate.toISOString() } });
});

// Update / Edit user
app.put('/api/admin/users/:email', authenticateToken, requireAdmin, (req: any, res) => {
  const targetEmail = req.params.email;
  const { nome, password, telefone, diasDeAcesso, estado } = req.body;

  const db = getDb();
  const userIndex = db.users.findIndex(u => u.email.toLowerCase() === targetEmail.toLowerCase());
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'Utilizador não encontrado.' });
  }

  const user = db.users[userIndex];
  if (user.role === 'admin') {
    return res.status(403).json({ error: 'Não é permitido modificar contas de administradores.' });
  }

  if (nome) user.nome = nome.trim();
  
  // If password is provided, secure hash it!
  if (password && password.trim() !== '') {
    user.password = hashPassword(password);
  }

  if (telefone) user.telefone = telefone.trim();
  if (estado) user.estado = estado;

  // Handle license calculation dynamically
  if (diasDeAcesso !== undefined) {
    const daysDiff = Number(diasDeAcesso) - user.diasDeAcesso;
    user.diasDeAcesso = Number(diasDeAcesso);
    
    const now = new Date();
    const currentExp = new Date(user.dataExpiracao);
    let newExpDate: Date;
    
    if (currentExp > now) {
      newExpDate = new Date(currentExp.getTime() + daysDiff * 24 * 60 * 60 * 1000);
    } else {
      newExpDate = new Date(now.getTime() + Number(diasDeAcesso) * 24 * 60 * 60 * 1000);
    }
    user.dataExpiracao = newExpDate.toISOString();
  }

  db.logs.push({
    id: Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
    action: 'Editar Utilizador',
    adminEmail: req.user.email,
    details: `Editada conta de ${targetEmail}. Estado: ${user.estado}. Dias: ${user.diasDeAcesso}.`,
  });

  saveDb(db);
  res.json({ message: 'Utilizador atualizado com sucesso.' });
});

// Delete user
app.delete('/api/admin/users/:email', authenticateToken, requireAdmin, (req: any, res) => {
  const targetEmail = req.params.email;
  const db = getDb();
  
  const index = db.users.findIndex(u => u.email.toLowerCase() === targetEmail.toLowerCase());
  if (index === -1) {
    return res.status(404).json({ error: 'Utilizador não encontrado.' });
  }

  const user = db.users[index];
  if (user.role === 'admin') {
    return res.status(403).json({ error: 'Não é permitido eliminar administradores.' });
  }

  db.users.splice(index, 1);

  db.logs.push({
    id: Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
    action: 'Eliminar Utilizador',
    adminEmail: req.user.email,
    details: `Eliminada conta de ${targetEmail}.`,
  });

  saveDb(db);
  res.json({ message: 'Utilizador eliminado com sucesso.' });
});

// ==========================================
// 3. ADMIN ANALYTICS & LOGS
// ==========================================

app.get('/api/admin/stats', authenticateToken, requireAdmin, (req, res) => {
  const db = getDb();
  const users = db.users.filter(u => u.role === 'user');
  
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.estado === 'Ativo').length;
  const blockedUsers = users.filter(u => u.estado === 'Bloqueado').length;
  const pendingUsers = users.filter(u => u.estado === 'Pendente').length;
  
  const now = new Date();
  const expiredLicenses = users.filter(u => new Date(u.dataExpiracao) < now).length;

  const totalAnalyses = db.history.length;
  const evaluated = db.history.filter(h => h.resultadoReal !== null);
  const totalWins = evaluated.filter(h => h.winLoss === 'WIN').length;
  const totalLosses = evaluated.filter(h => h.winLoss === 'LOSS').length;
  
  const globalAccuracy = evaluated.length > 0 ? 
    parseFloat(((totalWins / evaluated.length) * 100).toFixed(1)) : 0;

  res.json({
    totalUsers,
    activeUsers,
    blockedUsers,
    pendingUsers,
    expiredLicenses,
    totalAnalyses,
    totalWins,
    totalLosses,
    globalAccuracy
  });
});

app.get('/api/admin/logs', authenticateToken, requireAdmin, (req, res) => {
  const db = getDb();
  res.json(db.logs.slice().reverse());
});

// ==========================================
// 3.5. ENGINE STATE & CONTROL ENDPOINTS
// ==========================================

app.get('/api/analysis/engine-status', authenticateToken, (req: any, res) => {
  const db = getDb();
  const engineState = db.engineState || {
    status: 'Online',
    consecutiveLosses: 0,
    pauseStartTime: null,
    pauseEndTime: null,
    disabled: false,
    lastPrediction: null,
    lastWin: null,
    lastLoss: null
  };

  let timeRemainingSeconds = 0;
  if (engineState.status === 'Recalibrando' && engineState.pauseEndTime) {
    const endTime = new Date(engineState.pauseEndTime).getTime();
    timeRemainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  }

  const evaluated = db.history.filter(h => h.resultadoReal !== null && h.previsao !== 'NÃO APOSTAR');
  const total = evaluated.length;
  const wins = evaluated.filter(h => h.winLoss === 'WIN').length;
  const accuracy = total > 0 ? parseFloat(((wins / total) * 100).toFixed(1)) : 85.0;

  res.json({
    status: engineState.disabled ? 'Offline' : engineState.status,
    disabled: engineState.disabled,
    consecutiveLosses: engineState.consecutiveLosses,
    pauseStartTime: engineState.pauseStartTime,
    pauseEndTime: engineState.pauseEndTime,
    timeRemainingSeconds,
    lastPrediction: engineState.lastPrediction || 'Nenhum',
    lastWin: engineState.lastWin,
    lastLoss: engineState.lastLoss,
    accuracy
  });
});

app.get('/api/admin/engine/state', authenticateToken, requireAdmin, (req: any, res) => {
  const db = getDb();
  const engineState = db.engineState || {
    status: 'Online',
    consecutiveLosses: 0,
    pauseStartTime: null,
    pauseEndTime: null,
    disabled: false,
    lastPrediction: null,
    lastWin: null,
    lastLoss: null
  };

  let timeRemainingSeconds = 0;
  if (engineState.status === 'Recalibrando' && engineState.pauseEndTime) {
    const endTime = new Date(engineState.pauseEndTime).getTime();
    timeRemainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  }

  const engineLogs = db.engineLogs || [];

  res.json({
    engineState: {
      ...engineState,
      timeRemainingSeconds
    },
    engineLogs: engineLogs.slice().reverse()
  });
});

app.post('/api/admin/engine/control', authenticateToken, requireAdmin, (req: any, res) => {
  const { action, reason } = req.body;
  const db = getDb();
  
  if (!db.engineState) {
    db.engineState = {
      status: 'Online',
      consecutiveLosses: 0,
      pauseStartTime: null,
      pauseEndTime: null,
      disabled: false,
      lastPrediction: null,
      lastWin: null,
      lastLoss: null
    };
  }

  const adminEmail = req.user.email;
  const nowStr = new Date().toISOString();

  db.engineLogs = db.engineLogs || [];

  if (action === 'disable') {
    db.engineState.disabled = true;
    db.engineState.status = 'Offline';
    
    db.engineLogs.push({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: nowStr,
      action: 'DISABLE',
      horaPausa: nowStr,
      horaReinicio: null,
      motivo: reason || 'Desativado manualmente pelo administrador',
      consecutiveLosses: db.engineState.consecutiveLosses,
      whoTurnedOff: adminEmail,
      whoTurnedOn: null,
      adminResponsible: adminEmail
    });

    db.logs.push({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: nowStr,
      action: 'Motor Estatístico Desativado',
      adminEmail,
      details: `O administrador ${adminEmail} desativou o motor estatístico manualmente. Motivo: ${reason || 'Nenhum'}`,
    });

  } else if (action === 'enable') {
    db.engineState.disabled = false;
    db.engineState.status = 'Online';
    db.engineState.consecutiveLosses = 0;
    db.engineState.pauseStartTime = null;
    db.engineState.pauseEndTime = null;

    db.engineLogs.push({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: nowStr,
      action: 'ENABLE',
      horaPausa: null,
      horaReinicio: nowStr,
      motivo: 'Ativado manualmente pelo administrador',
      consecutiveLosses: 0,
      whoTurnedOff: null,
      whoTurnedOn: adminEmail,
      adminResponsible: adminEmail
    });

    db.logs.push({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: nowStr,
      action: 'Motor Estatístico Ativado',
      adminEmail,
      details: `O administrador ${adminEmail} ativou o motor estatístico manualmente.`,
    });

  } else if (action === 'restart') {
    db.engineState.disabled = false;
    db.engineState.status = 'Online';
    db.engineState.consecutiveLosses = 0;
    db.engineState.pauseStartTime = null;
    db.engineState.pauseEndTime = null;

    db.engineLogs.push({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: nowStr,
      action: 'RESTART',
      horaPausa: null,
      horaReinicio: nowStr,
      motivo: 'Reinício e recalibração manual do motor estatístico',
      consecutiveLosses: 0,
      whoTurnedOff: null,
      whoTurnedOn: adminEmail,
      adminResponsible: adminEmail
    });

    db.logs.push({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: nowStr,
      action: 'Motor Estatístico Reiniciado',
      adminEmail,
      details: `O administrador ${adminEmail} reiniciou e recalibrou o motor estatístico manualmente.`,
    });
  } else if (action === 'maintain') {
    db.logs.push({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: nowStr,
      action: 'Manter Pausa de Proteção',
      adminEmail,
      details: `O administrador ${adminEmail} confirmou e manteve a pausa do Modo de Proteção ativa.`,
    });
  } else {
    return res.status(400).json({ error: 'Ação inválida.' });
  }

  saveDb(db);
  res.json({ message: 'Ação executada com sucesso.', engineState: db.engineState });
});

// ==========================================
// 4. CLIENT PERSISTENT ROUND SEQUENCE ENDPOINTS
// ==========================================

app.get('/api/analysis/sequence', authenticateToken, (req: any, res) => {
  const db = getDb();
  const user = db.users.find(u => u.email.toLowerCase() === req.user.email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'Utilizador não encontrado.' });
  }
  res.json({ currentSequence: user.currentSequence || '' });
});

app.put('/api/analysis/sequence', authenticateToken, (req: any, res) => {
  const { sequence } = req.body;
  const db = getDb();
  const user = db.users.find(u => u.email.toLowerCase() === req.user.email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'Utilizador não encontrado.' });
  }
  
  user.currentSequence = (sequence || '').toUpperCase().replace(/[^PBT]/g, '');
  saveDb(db);
  res.json({ message: 'Sequência atualizada com sucesso.', currentSequence: user.currentSequence });
});

// ==========================================
// 5. CLIENT PREDICTIONS & OUTCOMES
// ==========================================

// FIXED (ERRO 7): Dedicated validation function for consecutive losses
export function calculateConsecutiveLosses(history: any[], userEmail: string, engineState: any): number {
  if (engineState && engineState.status === 'Online' && engineState.consecutiveLosses === 0) {
    return 0;
  }
  
  // Apenas contar LOSS consecutivos. WIN deve reiniciar imediatamente o contador de LOSS.
  const userHistory = history.filter(h => h.userId === userEmail && h.previsao !== 'NÃO APOSTAR' && h.resultadoReal !== null);
  let consecutiveLosses = 0;
  
  for (let i = userHistory.length - 1; i >= 0; i--) {
    const h = userHistory[i];
    if (h.winLoss === 'LOSS') {
      consecutiveLosses++;
    } else if (h.winLoss === 'WIN') {
      break; // WIN reinicia imediatamente o contador de LOSS
    }
  }
  return consecutiveLosses;
}

// Predict endpoint (with Admin denial, consecutive loss calculation, and auto-protection)
app.post('/api/analysis/predict', authenticateToken, async (req: any, res) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({ error: 'Administrador não joga. Administrador não analisa. Administrador apenas administra.' });
  }

  const { input } = req.body;
  if (!input) {
    return res.status(400).json({ error: 'A sequência de entrada é obrigatória.' });
  }

  try {
    const db = getDb();

    // Check administrative disablement
    if (db.engineState && db.engineState.disabled) {
      return res.status(403).json({ 
        error: '⚠️ O motor estatístico encontra-se temporariamente indisponível por decisão administrativa. Tente novamente mais tarde.' 
      });
    }

    // Check automatic recalibration mode (Protection Mode)
    if (db.engineState && db.engineState.status === 'Recalibrando') {
      const endTime = db.engineState.pauseEndTime ? new Date(db.engineState.pauseEndTime).getTime() : 0;
      const secondsLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      if (secondsLeft > 0) {
        return res.status(403).json({ 
          error: '⚠️ O motor estatístico detetou 3 perdas consecutivas. Para proteger a qualidade das previsões, o sistema entrou em modo de recalibração automática. Aguarde 5 minutos antes de realizar uma nova análise.',
          secondsLeft
        });
      }
    }

    const userEmail = req.user.email.toLowerCase();
    
    // Check license status first
    const user = db.users.find(u => u.email.toLowerCase() === userEmail);
    if (user && user.role === 'user' && new Date() > new Date(user.dataExpiracao)) {
      user.estado = 'Bloqueado';
      saveDb(db);
      return res.status(403).json({ error: 'Sua licença expirou e a sua conta foi suspensa.' });
    }

    // 1. CALCULATE CONSECUTIVE LOSSES FOR THIS USER USING THE DEDICATED FUNCTION (ERRO 7)
    const consecutiveLosses = calculateConsecutiveLosses(db.history, userEmail, db.engineState);

    // 2. RUN ENGINE WITH ULTRA-FAST 2-SECOND LIMIT (ERRO 3)
    const startTime = Date.now();
    const enginePromise = runHybridEngine(
      input,
      user?.modelWeights,
      consecutiveLosses
    );

    // Race to guarantee response time under 2 seconds (ideal <= 1s, max 4s)
    const predictionResult = await Promise.race([
      enginePromise,
      new Promise<PredictionResult>((_, reject) => setTimeout(() => reject(new Error('TIMEOUT_LIMIT')), 2000))
    ]).catch((err) => {
      console.warn('Prediction processing exceeded limit, triggering fast fallback:', err.message);
      
      // Retrieve last valid prediction from database history for this user
      const lastValid = db.history.slice().reverse().find(h => h.userId === userEmail && h.previsao !== 'NÃO APOSTAR');
      
      if (lastValid) {
        return {
          previsao: lastValid.previsao,
          probabilidades: lastValid.probabilidades,
          confianca: lastValid.confianca,
          sinal: lastValid.sinal,
          recomendacao: lastValid.recomendacao,
          dominante: lastValid.dominante,
          explicacao: `⚠️ O cálculo estatístico excedeu o tempo limite seguro de resposta. Foi utilizado o último modelo válido em memória para garantir a entrega imediata sem bloquear a interface.`,
          protecaoAtiva: false
        } as PredictionResult;
      } else {
        return {
          previsao: 'NÃO APOSTAR',
          probabilidades: { PLAYER: 33.3, BANKER: 33.3, TIE: 33.3 },
          confianca: 'BAIXA',
          sinal: 'SEM ENTRADA',
          recomendacao: 'Aguardar novas rodadas. Resposta rápida ativada.',
          dominante: 'Frequência Geral',
          explicacao: `⚠️ O processamento excedeu o tempo limite de resposta. Filtro de segurança preventivo ativado para evitar bloqueios.`,
          protecaoAtiva: false
        } as PredictionResult;
      }
    });

    const endTime = Date.now();
    const durationMs = endTime - startTime;

    const now = new Date();
    const pad = (num: number) => num.toString().padStart(2, '0');
    const YYYY = now.getFullYear();
    const MM = pad(now.getMonth() + 1);
    const DD = pad(now.getDate());
    const HH = pad(now.getHours());
    const MIN = pad(now.getMinutes());
    const SS = pad(now.getSeconds());

    const analysisId = Math.random().toString(36).substring(2, 9);
    
    const record: AnalysisRecord = {
      id: analysisId,
      userId: userEmail,
      input: input.toUpperCase().trim(),
      previsao: predictionResult.previsao,
      probabilidades: predictionResult.probabilidades,
      confianca: predictionResult.confianca,
      sinal: predictionResult.sinal,
      recomendacao: predictionResult.recomendacao,
      dominante: predictionResult.dominante,
      explicacao: predictionResult.explicacao,
      data: `${YYYY}-${MM}-${DD}`,
      hora: `${HH}:${MIN}:${SS}`,
      timestamp: now.toISOString(),
      resultadoReal: null,
      winLoss: null,
      tempoAnaliseMs: durationMs,
    };

    if (db.engineState && predictionResult.previsao !== 'NÃO APOSTAR') {
      db.engineState.lastPrediction = predictionResult.previsao;
    }

    db.history.push(record);
    saveDb(db);

    res.json({ id: analysisId, prediction: predictionResult, durationMs });
  } catch (error: any) {
    console.error('Error calculating prediction:', error);
    res.status(500).json({ error: 'Ocorreu um erro no motor de inteligência estatística.' });
  }
});

// Result confirmation (with reinforcement learning adjustment)
app.post('/api/analysis/result', authenticateToken, (req: any, res) => {
  const { analysisId, resultadoReal } = req.body;
  
  if (!analysisId || !resultadoReal) {
    return res.status(400).json({ error: 'O ID da análise e o resultado real são obrigatórios.' });
  }

  const db = getDb();
  const recordIndex = db.history.findIndex(h => h.id === analysisId && h.userId === req.user.email.toLowerCase());

  if (recordIndex === -1) {
    return res.status(404).json({ error: 'Análise não encontrada.' });
  }

  const record = db.history[recordIndex];
  if (record.resultadoReal !== null) {
    return res.status(400).json({ error: 'Esta análise já possui um resultado registado.' });
  }

  record.resultadoReal = resultadoReal; // 'PLAYER' | 'BANKER' | 'TIE'
  
  // Decide WIN/LOSS
  if (record.previsao === 'NÃO APOSTAR') {
    record.winLoss = null;
  } else {
    if (record.previsao === resultadoReal) {
      record.winLoss = 'WIN';
    } else {
      record.winLoss = 'LOSS';
    }
  }

  // Update global engine state
  if (db.engineState && record.previsao !== 'NÃO APOSTAR') {
    if (record.winLoss === 'WIN') {
      db.engineState.consecutiveLosses = 0;
      db.engineState.lastWin = new Date().toISOString();
    } else if (record.winLoss === 'LOSS') {
      db.engineState.consecutiveLosses = (db.engineState.consecutiveLosses || 0) + 1;
      db.engineState.lastLoss = new Date().toISOString();
      
      // If 3 consecutive losses, enter protection mode!
      if (db.engineState.consecutiveLosses >= 3) {
        db.engineState.status = 'Recalibrando';
        db.engineState.pauseStartTime = new Date().toISOString();
        db.engineState.pauseEndTime = new Date(Date.now() + 5 * 60 * 1000).toISOString();
        
        db.engineLogs = db.engineLogs || [];
        db.engineLogs.push({
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          action: 'PAUSE',
          horaPausa: new Date().toISOString(),
          horaReinicio: null,
          motivo: '3 perdas consecutivas detetadas no motor de predição',
          consecutiveLosses: db.engineState.consecutiveLosses,
          whoTurnedOff: 'SISTEMA',
          whoTurnedOn: null,
          adminResponsible: null,
        });

        db.logs.push({
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          action: 'Modo de Proteção Ativado',
          adminEmail: 'SISTEMA',
          details: `O motor estatístico entrou em Modo de Proteção por acumular ${db.engineState.consecutiveLosses} derrotas consecutivas. Pausa iniciada de 5 minutos.`,
        });
      }
    }
  }

  // ==========================================
  // REINFORCEMENT LEARNING WEIGHT ADJUSTMENT
  // ==========================================
  if (record.previsao !== 'NÃO APOSTAR') {
    const user = db.users.find(u => u.email.toLowerCase() === req.user.email.toLowerCase());
    if (user) {
      if (!user.modelWeights) {
        user.modelWeights = {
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
      }
      
      // Check performance of all 11 component engines on this sequence!
      const modelPerformance = evaluateIndividualModels(record.input, resultadoReal);
      
      for (const modelName in modelPerformance) {
        const wasCorrect = modelPerformance[modelName];
        const currentWeight = user.modelWeights[modelName] || 1.0;
        let newWeight = currentWeight;
        
        if (wasCorrect) {
          newWeight += 0.05; // Reinforce positive models
        } else {
          newWeight -= 0.10; // Penalize incorrect models ("LOSS o sistema aprende ainda mais")
        }
        
        user.modelWeights[modelName] = parseFloat(Math.max(0.1, Math.min(5.0, newWeight)).toFixed(2));
      }
    }
  }

  saveDb(db);
  res.json({ message: 'Resultado registado com sucesso.', record });
});

// Retrieve user history
app.get('/api/analysis/history', authenticateToken, (req: any, res) => {
  const db = getDb();
  const userHistory = db.history.filter(h => h.userId === req.user.email.toLowerCase());
  res.json(userHistory.slice().reverse());
});

// Retrieve user statistics summary
app.get('/api/analysis/stats', authenticateToken, (req: any, res) => {
  const db = getDb();
  const userHistory = db.history.filter(h => h.userId === req.user.email.toLowerCase());
  
  const total = userHistory.length;
  const evaluated = userHistory.filter(h => h.resultadoReal !== null && h.previsao !== 'NÃO APOSTAR');
  const wins = evaluated.filter(h => h.winLoss === 'WIN').length;
  const losses = evaluated.filter(h => h.winLoss === 'LOSS').length;

  const accuracy = evaluated.length > 0 ? 
    parseFloat(((wins / evaluated.length) * 100).toFixed(1)) : 0;

  // Get remaining days for license
  const user = db.users.find(u => u.email.toLowerCase() === req.user.email.toLowerCase());
  let diasRestantes = 0;
  if (user) {
    const expDate = new Date(user.dataExpiracao);
    const timeDiff = expDate.getTime() - new Date().getTime();
    diasRestantes = Math.max(0, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));
  }

  const lastPredictions = userHistory.slice(-5).reverse();

  res.json({
    totalAnalyses: total,
    wins,
    losses,
    accuracy,
    diasRestantes,
    ultimoResultado: userHistory.length > 0 ? userHistory[userHistory.length - 1] : null,
    lastPredictions
  });
});

// ==========================================
// 6. VITE DEVELOPMENT MIDDLEWARE & PRODUCTION STATIC HANDLER
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
