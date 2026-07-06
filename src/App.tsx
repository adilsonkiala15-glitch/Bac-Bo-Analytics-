import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Users, 
  History, 
  User as UserIcon, 
  PlusCircle, 
  RotateCcw, 
  LogOut, 
  Percent, 
  Trophy, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Activity, 
  Plus, 
  Edit2, 
  Trash2, 
  Lock, 
  Unlock, 
  RefreshCw, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ChevronRight,
  Phone,
  Search,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserSession, 
  HistoryRecord, 
  UserStats, 
  AdminStats, 
  AdminLog 
} from './types.ts';

// Shared Footer Component required in all pages
const Footer: React.FC = () => (
  <div className="mt-8 px-4 py-6 bg-slate-900/60 border-t border-slate-800 rounded-2xl text-center text-[10px] text-slate-500 leading-relaxed font-sans select-none">
    Este site foi desenvolvido pelos Engenheiros Menga, Eduardo e Cláudio com o objetivo de ajudar utilizadores a analisar padrões e probabilidades no Bac Bo. Este sistema não garante resultados e baseia-se exclusivamente em análises estatísticas, probabilísticas e dados históricos, não devendo ser interpretado como garantia de ganhos.
  </div>
);

// High-fidelity custom animated vector logo for BAC BO BOT
const LogoSVG: React.FC<{ className?: string }> = ({ className = "w-24 h-24" }) => (
  <svg className={`${className}`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3b0712" />
        <stop offset="50%" stopColor="#1e0208" />
        <stop offset="100%" stopColor="#0a0002" />
      </linearGradient>
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="50%" stopColor="#ca8a04" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
      <linearGradient id="redDice" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#991b1b" />
      </linearGradient>
      <linearGradient id="blueDice" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
      <filter id="shieldGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>
    
    {/* Outer Glowing Border */}
    <path 
      d="M100,10 L170,40 L170,120 C170,165 135,185 100,195 C65,185 30,165 30,120 L30,40 Z" 
      fill="url(#shieldGrad)" 
      stroke="url(#goldGrad)" 
      strokeWidth="4" 
      filter="url(#shieldGlow)"
    />

    {/* Gold Accent Shield Inner Line */}
    <path 
      d="M100,18 L160,44 L160,116 C160,154 132,172 100,182 C68,172 40,154 40,116 L40,44 Z" 
      fill="transparent" 
      stroke="url(#goldGrad)" 
      strokeWidth="1.5" 
      opacity="0.6"
    />

    {/* Dice 1 (Blue Player) at Top Left */}
    <g transform="translate(68, 48) rotate(-12) scale(0.9)">
      <rect x="0" y="0" width="28" height="28" rx="6" fill="url(#blueDice)" stroke="#1d4ed8" strokeWidth="1" />
      <circle cx="7" cy="7" r="2.5" fill="white" />
      <circle cx="21" cy="21" r="2.5" fill="white" />
      <circle cx="14" cy="14" r="2.5" fill="white" />
    </g>

    {/* Dice 2 (Red Banker) at Top Right */}
    <g transform="translate(104, 45) rotate(15) scale(0.9)">
      <rect x="0" y="0" width="28" height="28" rx="6" fill="url(#redDice)" stroke="#b91c1c" strokeWidth="1" />
      <circle cx="7" cy="7" r="2.5" fill="white" />
      <circle cx="21" cy="7" r="2.5" fill="white" />
      <circle cx="7" cy="21" r="2.5" fill="white" />
      <circle cx="21" cy="21" r="2.5" fill="white" />
      <circle cx="14" cy="14" r="3.5" fill="white" />
    </g>

    {/* Elegant Golden Ribbon Banner for BAC BO */}
    <path 
      d="M20,95 L180,95 L170,115 L100,120 L30,115 Z" 
      fill="#111827" 
      stroke="url(#goldGrad)" 
      strokeWidth="2"
    />
    <text 
      x="100" 
      y="111" 
      fill="url(#goldGrad)" 
      fontSize="15" 
      fontWeight="900" 
      fontFamily="serif" 
      textAnchor="middle" 
      letterSpacing="2"
    >
      BAC BO
    </text>

    {/* Subtitle Line 1 */}
    <text 
      x="100" 
      y="132" 
      fill="white" 
      fontSize="7.5" 
      fontWeight="700" 
      fontFamily="sans-serif" 
      textAnchor="middle" 
      letterSpacing="0.8"
    >
      ANÁLISE DE PROBABILIDADE
    </text>

    {/* Subtitle Line 2 */}
    <text 
      x="100" 
      y="143" 
      fill="url(#goldGrad)" 
      fontSize="7" 
      fontWeight="700" 
      fontFamily="sans-serif" 
      textAnchor="middle" 
      letterSpacing="1.2"
    >
      DE JOGADA
    </text>

    {/* Mini gold statistics symbol inside a gold box at bottom */}
    <g transform="translate(88, 152) scale(0.8)">
      <rect x="0" y="0" width="30" height="24" rx="4" fill="#1f2937" stroke="url(#goldGrad)" strokeWidth="1" />
      {/* Bars */}
      <line x1="6" y1="18" x2="6" y2="12" stroke="url(#goldGrad)" strokeWidth="2" strokeLinecap="round" />
      <line x1="11" y1="18" x2="11" y2="8" stroke="url(#goldGrad)" strokeWidth="2" strokeLinecap="round" />
      <line x1="16" y1="18" x2="16" y2="14" stroke="url(#goldGrad)" strokeWidth="2" strokeLinecap="round" />
      {/* Magnifying Glass */}
      <circle cx="21" cy="10" r="3.5" stroke="white" strokeWidth="1" fill="transparent" />
      <line x1="23.5" y1="12.5" x2="27" y2="16" stroke="white" strokeWidth="1" strokeLinecap="round" />
    </g>
  </svg>
);

export default function App() {
  // Session / Auth States
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<UserSession | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // App Navigation Tabs
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analise' | 'historico' | 'perfil' | 'admin_dashboard' | 'admin_users' | 'admin_logs'>('dashboard');

  // Client Dashboard/Stats
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [isFetchingStats, setIsFetchingStats] = useState(false);

  // Dynamic Incremental Sequence round storage (loaded & saved dynamically via backend)
  const [inputSequence, setInputSequence] = useState<('P' | 'B' | 'T')[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);
  const [activePrediction, setActivePrediction] = useState<HistoryRecord | null>(null);

  // Admin Dashboard/Management States
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [userFormOpen, setUserFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  
  // Admin User Form Fields
  const [formNome, setFormNome] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formTelefone, setFormTelefone] = useState('');
  const [formDias, setFormDias] = useState(30);
  const [formEstado, setFormEstado] = useState<'Ativo' | 'Bloqueado' | 'Pendente'>('Ativo');
  const [formSuccessMessage, setFormSuccessMessage] = useState('');
  const [formErrorMessage, setFormErrorMessage] = useState('');
  const [formIsSubmitting, setFormIsSubmitting] = useState(false);

  // Toast System
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Engine State tracking
  const [engineStatus, setEngineStatus] = useState<any>(null);
  const [adminAlertShown, setAdminAlertShown] = useState<boolean>(false);

  const fetchEngineStatus = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/analysis/engine-status', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEngineStatus(data);
      }
    } catch (err) {
      console.error('Error fetching engine status:', err);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchEngineStatus();
    const interval = setInterval(fetchEngineStatus, 2000);
    return () => clearInterval(interval);
  }, [token]);

  const handleEngineControl = async (action: 'enable' | 'disable' | 'restart' | 'maintain', motivo?: string) => {
    try {
      const res = await fetch('/api/admin/engine/control', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action, motivo })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || 'Operação efetuada com sucesso!', 'success');
        fetchEngineStatus();
        if (activeTab === 'admin_dashboard') {
          fetchAdminStats();
        }
      } else {
        showToast(data.error || 'Erro ao efetuar operação.', 'error');
      }
    } catch (err) {
      showToast('Erro ao comunicar com o servidor.', 'error');
    }
  };

  const formatTimeRemaining = (seconds: number) => {
    if (seconds <= 0) return '00:00';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // On mount check session
  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    }
  }, [token]);

  // Synchronize Tab Data based on current authenticated User role
  useEffect(() => {
    if (!token || !user) return;

    if (user.role === 'admin') {
      if (activeTab === 'dashboard' || activeTab === 'analise' || activeTab === 'historico' || activeTab === 'perfil') {
        setActiveTab('admin_dashboard');
      }
      if (activeTab === 'admin_dashboard') {
        fetchAdminStats();
      } else if (activeTab === 'admin_users') {
        fetchAdminUsers();
      } else if (activeTab === 'admin_logs') {
        fetchAdminLogs();
      }
    } else {
      if (activeTab === 'admin_dashboard' || activeTab === 'admin_users' || activeTab === 'admin_logs') {
        setActiveTab('dashboard');
      }
      if (activeTab === 'dashboard') {
        fetchUserStats();
      } else if (activeTab === 'analise') {
        fetchSequence();
        fetchUserStats();
      } else if (activeTab === 'historico') {
        fetchHistory();
      }
    }
  }, [user, activeTab, token]);

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        if (data.role === 'admin') {
          setActiveTab('admin_dashboard');
        } else {
          setActiveTab('dashboard');
        }
      } else {
        handleLogout();
      }
    } catch (e) {
      console.error(e);
      handleLogout();
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setLoginError('Preencha todos os campos obrigatórios.');
      return;
    }
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        showToast('Início de sessão efetuado!', 'success');
        if (data.user.role === 'admin') {
          setActiveTab('admin_dashboard');
        } else {
          setActiveTab('dashboard');
        }
      } else {
        setLoginError(data.error || 'Credenciais incorretas.');
      }
    } catch (err) {
      setLoginError('Não foi possível conectar ao servidor.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setInputSequence([]);
    setActivePrediction(null);
    showToast('Sessão encerrada.', 'info');
  };

  // ==========================================
  // CLIENT PERSISTENT SEQUENCE METHODS
  // ==========================================

  const fetchSequence = async () => {
    try {
      const res = await fetch('/api/analysis/sequence', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.currentSequence) {
          setInputSequence(data.currentSequence.split('') as ('P' | 'B' | 'T')[]);
        } else {
          setInputSequence([]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveSequenceToDb = async (newSeq: ('P' | 'B' | 'T')[]) => {
    try {
      await fetch('/api/analysis/sequence', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ sequence: newSeq.join('') })
      });
    } catch (err) {
      console.error('Error saving sequence:', err);
    }
  };

  const appendSequenceVal = (val: 'P' | 'B' | 'T') => {
    if (inputSequence.length >= 25) {
      showToast('Limite de 25 rodadas atingido.', 'info');
      return;
    }
    const updated = [...inputSequence, val];
    setInputSequence(updated);
    saveSequenceToDb(updated);
  };

  const backspaceSequence = () => {
    const updated = inputSequence.slice(0, -1);
    setInputSequence(updated);
    saveSequenceToDb(updated);
  };

  const clearSequence = () => {
    setInputSequence([]);
    saveSequenceToDb([]);
    showToast('Sequência de rodadas limpa.', 'info');
  };

  const applyRandomPreset = () => {
    const presets = [
      ['P', 'B', 'P', 'P', 'B', 'T', 'B', 'P'],
      ['B', 'B', 'P', 'B', 'T', 'P', 'B', 'B'],
      ['P', 'P', 'B', 'P', 'P', 'B', 'T', 'P'],
      ['T', 'B', 'B', 'P', 'B', 'B', 'P', 'T']
    ];
    const chosen = presets[Math.floor(Math.random() * presets.length)] as ('P' | 'B' | 'T')[];
    setInputSequence(chosen);
    saveSequenceToDb(chosen);
    showToast('Padrão simulado aplicado!', 'info');
  };

  // ==========================================
  // CLIENT CORE STATISTICS & ACTIONS
  // ==========================================

  const fetchUserStats = async () => {
    setIsFetchingStats(true);
    try {
      const res = await fetch('/api/analysis/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUserStats(data);
        if (data.ultimoResultado && data.ultimoResultado.resultadoReal === null) {
          setActivePrediction(data.ultimoResultado);
        } else {
          setActivePrediction(null);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingStats(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/analysis/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePredict = async () => {
    if (inputSequence.length < 4) {
      showToast('Introduza pelo menos 4 rodadas.', 'error');
      return;
    }
    setIsCalculating(true);
    const seqStr = inputSequence.join(' ');

    try {
      const res = await fetch('/api/analysis/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ input: seqStr })
      });

      const data = await res.json();
      if (res.ok) {
        showToast('Previsão calculada com sucesso!', 'success');
        fetchUserStats();
      } else {
        showToast(data.error || 'Erro no motor estatístico.', 'error');
      }
    } catch (err) {
      showToast('Sem ligação ao servidor.', 'error');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleRegisterResult = async (realResult: 'PLAYER' | 'BANKER' | 'TIE') => {
    if (!activePrediction) return;

    try {
      const res = await fetch('/api/analysis/result', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          analysisId: activePrediction.id,
          resultadoReal: realResult
        })
      });

      if (res.ok) {
        const isWin = activePrediction.previsao === 'NÃO APOSTAR' ? 'Nula' : 
                     (activePrediction.previsao === realResult ? 'Vencida! 🟢 WIN' : 'Perdida 🔴 LOSS');
        showToast(`Resultado registado: ${isWin}`, 'success');
        setActivePrediction(null);
        fetchUserStats();
        fetchHistory();
      } else {
        const data = await res.json();
        showToast(data.error || 'Erro ao registar o resultado.', 'error');
      }
    } catch (err) {
      showToast('Erro ao comunicar com o servidor.', 'error');
    }
  };

  const handleRegisterResultHistory = async (analysisId: string, realResult: 'PLAYER' | 'BANKER' | 'TIE') => {
    try {
      const res = await fetch('/api/analysis/result', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          analysisId,
          resultadoReal: realResult
        })
      });

      if (res.ok) {
        showToast('Resultado registado no histórico!', 'success');
        fetchHistory();
        fetchUserStats();
      } else {
        const data = await res.json();
        showToast(data.error || 'Erro ao registar.', 'error');
      }
    } catch (err) {
      showToast('Erro na ligação.', 'error');
    }
  };

  // ==========================================
  // ADMIN PANEL STATISTICS & CRUD OPERATIONS
  // ==========================================

  const fetchAdminStats = async () => {
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminUsers = async () => {
    try {
      const res = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminUsers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminLogs = async () => {
    try {
      const res = await fetch('/api/admin/logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminLogs(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNome || !formEmail || !formPassword || !formTelefone || formDias === undefined) {
      setFormErrorMessage('Preencha todos os campos obrigatórios.');
      return;
    }
    setFormIsSubmitting(true);
    setFormErrorMessage('');
    setFormSuccessMessage('');

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: formNome,
          email: formEmail,
          password: formPassword,
          telefone: formTelefone,
          diasDeAcesso: formDias,
          estado: formEstado
        })
      });

      const data = await res.json();
      if (res.ok) {
        const dateStr = new Date(data.user.dataExpiracao).toLocaleDateString('pt-PT');
        setFormSuccessMessage(`Utilizador registado!\nExpiração: ${dateStr}\nLicença calculada.`);
        showToast('Novo utilizador criado!', 'success');
        
        // Reset inputs
        setFormNome('');
        setFormEmail('');
        setFormPassword('');
        setFormTelefone('');
        setFormDias(30);
        setFormEstado('Ativo');
        
        fetchAdminUsers();
        fetchAdminStats();
      } else {
        setFormErrorMessage(data.error || 'Erro ao registar utilizador.');
      }
    } catch (err) {
      setFormErrorMessage('Erro de comunicação com o servidor.');
    } finally {
      setFormIsSubmitting(false);
    }
  };

  const handleEditUserClick = (targetUser: any) => {
    setEditingUser(targetUser);
    setFormNome(targetUser.nome || '');
    setFormEmail(targetUser.email);
    setFormPassword(''); // leave empty to not alter password
    setFormTelefone(targetUser.telefone);
    setFormDias(targetUser.diasDeAcesso);
    setFormEstado(targetUser.estado);
    setFormSuccessMessage('');
    setFormErrorMessage('');
    setUserFormOpen(true);
  };

  const handleUpdateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormIsSubmitting(true);
    setFormErrorMessage('');
    setFormSuccessMessage('');

    try {
      const res = await fetch(`/api/admin/users/${editingUser.email}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: formNome,
          password: formPassword || undefined,
          telefone: formTelefone,
          diasDeAcesso: formDias,
          estado: formEstado
        })
      });

      if (res.ok) {
        showToast('Conta de utilizador atualizada!', 'success');
        setUserFormOpen(false);
        setEditingUser(null);
        
        // Clear fields
        setFormNome('');
        setFormEmail('');
        setFormPassword('');
        setFormTelefone('');
        setFormDias(30);
        
        fetchAdminUsers();
        fetchAdminStats();
      } else {
        const data = await res.json();
        setFormErrorMessage(data.error || 'Erro ao atualizar.');
      }
    } catch (err) {
      setFormErrorMessage('Erro de comunicação.');
    } finally {
      setFormIsSubmitting(false);
    }
  };

  const handleDeleteUserClick = async (email: string) => {
    if (!window.confirm(`Tem a certeza de que pretende remover definitivamente o utilizador ${email}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${email}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        showToast('Utilizador excluído com sucesso.', 'success');
        fetchAdminUsers();
        fetchAdminStats();
      } else {
        const data = await res.json();
        showToast(data.error || 'Erro ao remover utilizador.', 'error');
      }
    } catch (err) {
      showToast('Erro de rede.', 'error');
    }
  };

  const toggleUserActivation = async (targetUser: any) => {
    const newEstado = targetUser.estado === 'Ativo' ? 'Bloqueado' : 'Ativo';
    try {
      const res = await fetch(`/api/admin/users/${targetUser.email}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: newEstado })
      });

      if (res.ok) {
        showToast(newEstado === 'Bloqueado' ? 'Acesso suspenso!' : 'Acesso reativado!');
        fetchAdminUsers();
        fetchAdminStats();
      } else {
        const data = await res.json();
        showToast(data.error || 'Erro ao alterar estado.', 'error');
      }
    } catch (err) {
      showToast('Erro na requisição.', 'error');
    }
  };

  const formatIsoDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('pt-PT') + ' ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return isoString;
    }
  };

  // Admin users filters
  const filteredUsersList = adminUsers.filter((u) => {
    const term = searchTerm.toLowerCase();
    return (
      u.email.toLowerCase().includes(term) ||
      (u.nome && u.nome.toLowerCase().includes(term)) ||
      u.telefone.includes(term) ||
      u.estado.toLowerCase().includes(term)
    );
  });

  // ==========================================
  // RENDER INTERFACE
  // ==========================================

  // 1. LOGIN SCREEN
  if (!token || !user) {
    return (
      <div id="login-screen-view" className="min-h-screen w-full bg-[#0b0e11] flex flex-col items-center justify-center p-4 selection:bg-player-blue/20 select-none">
        <div className="w-full max-w-md bg-[#151a21] border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          {/* Top glowing gradient brand line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-player-blue via-tie-yellow to-banker-red"></div>
          
          <div className="text-center mt-4 mb-8">
            <LogoSVG className="w-18 h-18 mx-auto mb-3" />
            <h1 className="font-display font-extrabold text-3xl text-white tracking-tight">
              BAC BO BOT
            </h1>
            <p className="text-[10px] text-slate-400 tracking-wider uppercase font-mono mt-1">
              Motor Híbrido de Inteligência e Predição
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="p-3 bg-red-950/40 border border-red-500/20 rounded-xl flex items-start gap-2 text-[11px] text-red-400"
              >
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{loginError}</span>
              </motion.div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Email Registado</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="exemplo@gmail.com"
                className="w-full bg-[#0b0e11] border border-slate-800 focus:border-player-blue rounded-xl px-4 py-3 text-xs text-slate-100 placeholder:text-slate-600 outline-none transition-all"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Palavra-passe</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Introduza a sua senha"
                className="w-full bg-[#0b0e11] border border-slate-800 focus:border-player-blue rounded-xl px-4 py-3 text-xs text-slate-100 placeholder:text-slate-600 outline-none transition-all"
                required
              />
            </div>

            <button
              id="btn-login-submit"
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-gradient-to-r from-player-blue to-blue-700 hover:shadow-lg active:scale-[0.98] rounded-xl text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border-0 mt-4 flex items-center justify-center gap-1.5"
            >
              {isLoggingIn ? (
                <>
                  <RefreshCw className="animate-spin" size={14} />
                  <span>A autenticar...</span>
                </>
              ) : (
                <>
                  <span>Entrar no Sistema</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <Footer />
        </div>
      </div>
    );
  }

  // 2. MAIN APPLICATION SHELL (MOBILE DESIGN - Android Mockup frame centered)
  return (
    <div id="app-main-view" className="min-h-screen bg-[#0b0e11] text-slate-200 font-sans flex flex-col items-center select-none overflow-x-hidden selection:bg-player-blue/20">
      
      {/* Dynamic Floating Toast Alerts */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 16, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`fixed top-4 z-50 px-4 py-3 rounded-xl text-[11px] font-bold shadow-2xl flex items-center gap-2 border backdrop-blur-md max-w-[90%] ${
              toast.type === 'success' ? 'bg-emerald-950/90 text-emerald-400 border-emerald-500/30' :
              toast.type === 'error' ? 'bg-red-950/90 text-red-400 border-red-500/30' :
              'bg-slate-900/95 text-sky-400 border-sky-500/30'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 size={14} className="shrink-0" />}
            {toast.type === 'error' && <AlertCircle size={14} className="shrink-0" />}
            {toast.type === 'info' && <AlertTriangle size={14} className="shrink-0" />}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container mimicking premium Android app viewport layout */}
      <div className="w-full max-w-md min-h-screen flex flex-col bg-[#0b0e11] border-x border-slate-900 shadow-2xl pb-24 relative overflow-hidden">
        
        {/* Application Status Bar / Header */}
        <header className="bg-[#151a21]/90 backdrop-blur-md sticky top-0 z-40 border-b border-slate-800 px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogoSVG className="w-8 h-8 filter-none" />
            <div>
              <h2 className="font-display font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5 leading-none">
                BAC BO BOT 
                {user.role === 'admin' ? (
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-500 font-mono font-bold tracking-wider">ADMIN</span>
                ) : (
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-500 font-mono font-bold tracking-wider">CLIENT</span>
                )}
              </h2>
              <p className="text-[8px] text-slate-500 font-mono mt-0.5 uppercase tracking-widest leading-none">Status: Ligado • Online</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user.role === 'user' && (
              <div className="px-2 py-1 bg-[#0b0e11] border border-slate-800 rounded-xl flex items-center gap-1">
                <Clock size={10} className="text-tie-yellow animate-pulse" />
                <span className="text-[9px] font-mono text-slate-300 font-semibold">{userStats ? `${userStats.diasRestantes}D` : '--'} Restantes</span>
              </div>
            )}
            <button 
              onClick={handleLogout}
              className="p-2 bg-[#0b0e11] hover:bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
              title="Encerrar Sessão"
            >
              <LogOut size={12} />
            </button>
          </div>
        </header>

        {/* Viewport content area */}
        <main className="flex-1 px-4 py-5 overflow-y-auto">
          
          {/* ========================================================= */}
          {/* USER CLIENT VIEWS */}
          {/* ========================================================= */}
          {user.role === 'user' && (
            <AnimatePresence mode="wait">
              
              {/* TAB 1: CLIENT DASHBOARD OVERVIEW */}
              {activeTab === 'dashboard' && (
                <motion.div
                  key="user_dashboard_tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-5"
                >
                  {/* Active Premium Subscription Banner */}
                  <div className="bg-gradient-to-tr from-[#151a21] to-[#0b0e11] border border-slate-800 rounded-2xl p-4 relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-player-blue/5 blur-2xl rounded-full"></div>
                    <div className="flex justify-between items-center relative z-10">
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold font-mono">Subscrição Ativa</span>
                        <h3 className="text-white font-bold text-base flex items-center gap-1.5">
                          Licença Premium <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        </h3>
                        <p className="text-[10px] text-slate-500">
                          Utilizador: <span className="text-slate-300 font-semibold">{user.nome || user.email}</span>
                        </p>
                        <p className="text-[9px] text-slate-400 font-mono">
                          Expira em {new Date(user.dataExpiracao).toLocaleDateString('pt-PT')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-3xl font-display font-extrabold text-tie-yellow leading-none block">
                          {userStats ? userStats.diasRestantes : '--'}
                        </span>
                        <span className="text-[8px] text-slate-500 uppercase tracking-wider font-bold">Dias Restantes</span>
                      </div>
                    </div>
                  </div>

                  {/* Operational stats card grids */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[#151a21] border border-slate-800 rounded-xl p-3 text-center flex flex-col justify-between h-24">
                      <span className="text-[8px] uppercase tracking-wider font-bold text-slate-500 block leading-tight">Total Sinais</span>
                      <span className="text-lg font-display font-extrabold text-white block my-1">
                        {userStats ? userStats.totalAnalyses : '--'}
                      </span>
                      <span className="text-[8px] text-slate-400 flex items-center justify-center gap-0.5 leading-none">
                        <Activity size={8} /> analisados
                      </span>
                    </div>

                    <div className="bg-[#151a21] border border-slate-800 rounded-xl p-3 text-center flex flex-col justify-between h-24">
                      <span className="text-[8px] uppercase tracking-wider font-bold text-slate-500 block leading-tight">WINS / LOSSES</span>
                      <div className="flex items-center justify-center gap-1 my-1 leading-none">
                        <span className="text-base font-display font-extrabold text-emerald-400">
                          {userStats ? userStats.wins : '-'}
                        </span>
                        <span className="text-slate-600">/</span>
                        <span className="text-base font-display font-extrabold text-banker-red">
                          {userStats ? userStats.losses : '-'}
                        </span>
                      </div>
                      <span className="text-[8px] text-emerald-400 font-bold bg-emerald-500/10 py-0.5 rounded-full block border border-emerald-500/25 uppercase text-[7px] leading-none">
                        Resultados
                      </span>
                    </div>

                    <div className="bg-[#151a21] border border-slate-800 rounded-xl p-3 text-center flex flex-col justify-between h-24">
                      <span className="text-[8px] uppercase tracking-wider font-bold text-slate-500 block leading-tight">Precisão</span>
                      <span className="text-lg font-display font-extrabold text-player-blue block my-1">
                        {userStats ? `${userStats.accuracy}%` : '--'}
                      </span>
                      <span className="text-[8px] text-slate-400 flex items-center justify-center gap-0.5 leading-none">
                        <Trophy size={8} /> acerto real
                      </span>
                    </div>
                  </div>

                  {/* Circular visual accuracy meter */}
                  <div className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                    <div className="relative shrink-0 flex items-center justify-center">
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle cx="32" cy="32" r="28" stroke="#0b0e11" strokeWidth="5" fill="transparent" />
                        <circle 
                          cx="32" 
                          cy="32" 
                          r="28" 
                          stroke="#2563eb" 
                          strokeWidth="5" 
                          fill="transparent" 
                          strokeDasharray={2 * Math.PI * 28}
                          strokeDashoffset={2 * Math.PI * 28 * (1 - (userStats ? userStats.accuracy : 0) / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-[11px] font-display font-bold text-white">
                        {userStats ? `${userStats.accuracy}%` : '0%'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1 leading-none">
                        Meta de Assertividade Média
                      </h4>
                      <p className="text-[9px] text-slate-400 leading-normal">
                        O motor estatístico ponderado e auto-aprendizado visa taxas superiores a 80% através de recalibrações constantes.
                      </p>
                    </div>
                  </div>

                  {/* Pending Decision Outcome Widget */}
                  {activePrediction && (
                    <div className="bg-[#151a21] border-2 border-tie-yellow/30 rounded-2xl p-4 space-y-3 relative overflow-hidden">
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-tie-yellow/10 border border-tie-yellow/30 px-2 py-0.5 rounded-full">
                        <span className="w-1 h-1 rounded-full bg-tie-yellow animate-ping"></span>
                        <span className="text-[7.5px] font-bold text-tie-yellow font-mono uppercase tracking-wider">Aguardando Feedback</span>
                      </div>
                      
                      <div className="space-y-1">
                        <span className="text-[8px] text-slate-500 uppercase font-mono block">Resultado da Última Previsão:</span>
                        <h3 className={`text-base font-display font-extrabold ${
                          activePrediction.previsao === 'PLAYER' ? 'text-player-blue' :
                          activePrediction.previsao === 'BANKER' ? 'text-banker-red' :
                          activePrediction.previsao === 'TIE' ? 'text-tie-yellow' : 'text-slate-400'
                        }`}>
                          {activePrediction.previsao === 'PLAYER' ? '🔵 PLAYER' :
                           activePrediction.previsao === 'BANKER' ? '🔴 BANKER' :
                           activePrediction.previsao === 'TIE' ? '🟡 TIE' : '⚠️ NÃO APOSTAR'}
                        </h3>
                      </div>

                      <div className="bg-[#0b0e11] p-3 rounded-xl border border-slate-800 space-y-2">
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wide text-center">Indique o resultado oficial para calibrar o bot:</p>
                        <div className="grid grid-cols-3 gap-2">
                          <button 
                            onClick={() => handleRegisterResult('PLAYER')}
                            className="py-1.5 bg-player-blue/10 hover:bg-player-blue/20 border border-player-blue/30 text-player-blue font-bold text-[10px] rounded-lg cursor-pointer"
                          >
                            🔵 Player
                          </button>
                          <button 
                            onClick={() => handleRegisterResult('BANKER')}
                            className="py-1.5 bg-banker-red/10 hover:bg-banker-red/20 border border-banker-red/30 text-banker-red font-bold text-[10px] rounded-lg cursor-pointer"
                          >
                            🔴 Banker
                          </button>
                          <button 
                            onClick={() => handleRegisterResult('TIE')}
                            className="py-1.5 bg-tie-yellow/10 hover:bg-tie-yellow/20 border border-tie-yellow/30 text-tie-yellow font-bold text-[10px] rounded-lg cursor-pointer"
                          >
                            🟡 Tie
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Recent Predictions Feed */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 font-mono">Últimas Previsões</span>
                      <button 
                        onClick={() => setActiveTab('historico')}
                        className="text-[9px] text-player-blue font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        Ver Historial Completo <ChevronRight size={11} />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {userStats?.lastPredictions && userStats.lastPredictions.length > 0 ? (
                        userStats.lastPredictions.map((rec) => (
                          <div key={rec.id} className="bg-[#151a21] border border-slate-800 rounded-xl p-3 flex justify-between items-center text-xs">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className={`font-bold font-display ${
                                  rec.previsao === 'PLAYER' ? 'text-player-blue' :
                                  rec.previsao === 'BANKER' ? 'text-banker-red' :
                                  rec.previsao === 'TIE' ? 'text-tie-yellow' : 'text-slate-500'
                                }`}>
                                  {rec.previsao === 'PLAYER' ? '🔵 PLAYER' :
                                   rec.previsao === 'BANKER' ? '🔴 BANKER' :
                                   rec.previsao === 'TIE' ? '🟡 TIE' : '⚠️ NÃO OPERAR'}
                                </span>
                                <span className="text-[8px] text-slate-500 font-mono">{rec.hora}</span>
                              </div>
                              <p className="text-[9px] text-slate-500 font-mono truncate max-w-[200px]">
                                Sequência: {rec.input}
                              </p>
                            </div>

                            <div className="shrink-0 text-right">
                              {rec.resultadoReal ? (
                                <span className={`px-2 py-0.5 rounded-md font-mono font-bold text-[8.5px] border ${
                                  rec.winLoss === 'WIN' ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' :
                                  rec.winLoss === 'LOSS' ? 'bg-red-500/15 border-red-500/25 text-red-400' :
                                  'bg-slate-800 border-slate-700 text-slate-400'
                                }`}>
                                  {rec.winLoss || 'NULA'}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md bg-tie-yellow/10 border border-tie-yellow/20 text-tie-yellow text-[8.5px] font-bold animate-pulse font-mono">
                                  PENDENTE
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-6 bg-[#151a21]/40 border border-slate-800/60 rounded-xl text-center text-xs text-slate-500">
                          Nenhum sinal gerado no momento. Aceda ao Analisador para iniciar.
                        </div>
                      )}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* TAB 2: LIVE ANALYZER WITH PERSISTENT ROUND MEMORY */}
              {activeTab === 'analise' && (
                <motion.div
                  key="user_analise_tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-5"
                >
                  {/* Protection Mode / recalibration countdown */}
                  {engineStatus?.status === 'Recalibrando' && (
                    <div className="bg-amber-950/40 border-2 border-amber-500/40 rounded-2xl p-4 space-y-3 relative overflow-hidden">
                      <div className="absolute -right-6 -bottom-6 text-amber-500/10 rotate-12">
                        <Activity size={96} />
                      </div>
                      <div className="flex items-start gap-3 relative z-10">
                        <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} />
                        <div className="space-y-1">
                          <h4 className="text-white font-bold text-xs flex items-center gap-1.5 leading-none">
                            MODO DE PROTEÇÃO ATIVO
                          </h4>
                          <p className="text-[10px] text-slate-300 leading-normal text-justify">
                            ⚠️ O motor estatístico detetou 3 perdas consecutivas. Para proteger a qualidade das previsões, o sistema entrou em modo de recalibração automática. Aguarde 5 minutos antes de realizar uma nova análise.
                          </p>
                        </div>
                      </div>

                      {/* Recalibrating micro-tasks animations */}
                      <div className="bg-[#0b0e11] p-3 rounded-xl border border-slate-800 space-y-2 text-[9px] font-mono text-slate-400 relative z-10">
                        <div className="flex justify-between items-center">
                          <span className="text-amber-500 font-bold animate-pulse">● Recalibrando Motor Estatístico...</span>
                          <span className="text-amber-500 font-bold font-mono">
                            {formatTimeRemaining(engineStatus.timeRemainingSeconds)}
                          </span>
                        </div>
                        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full rounded-full transition-all duration-1000" 
                            style={{ width: `${Math.min(100, Math.max(5, (1 - (engineStatus.timeRemainingSeconds / 300)) * 100))}%` }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[8px] text-slate-500 pt-1 border-t border-slate-900">
                          <span className="flex items-center gap-1">✓ Cadeias de Markov</span>
                          <span className="flex items-center gap-1">✓ Motor de Bayes</span>
                          <span className="flex items-center gap-1">✓ Frequência Recente</span>
                          <span className="flex items-center gap-1">✓ Padrões de N-Gramas</span>
                          <span className="flex items-center gap-1">✓ Ponderação Temporal</span>
                          <span className="flex items-center gap-1">✓ Recalibração de Pesos</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Administrative Disablement Mode */}
                  {engineStatus?.disabled && (
                    <div className="bg-red-950/40 border-2 border-red-500/40 rounded-2xl p-4 space-y-2 relative overflow-hidden">
                      <div className="flex items-start gap-3">
                        <Lock className="text-red-500 shrink-0 mt-0.5" size={20} />
                        <div className="space-y-1">
                          <h4 className="text-white font-bold text-xs flex items-center gap-1.5 leading-none">
                            MOTOR ESTATÍSTICO DESATIVADO
                          </h4>
                          <p className="text-[10px] text-slate-300 leading-normal text-justify">
                            ⚠️ O motor estatístico encontra-se temporariamente desativado para manutenção ou decisão administrativa. Nenhuma nova previsão pode ser gerada de momento.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Round Sequence Feed Entry panel */}
                  <div className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-white font-bold text-sm">Alimentador do Motor Estatístico</h3>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        Toque nos botões para registar cada nova rodada à medida que sai no painel real. O robô memoriza incrementalmente no banco de dados e recalcula o consenso.
                      </p>
                    </div>

                    {/* Colored direct touch action buttons (Touch targets strictly > 44px) */}
                    <div className="grid grid-cols-3 gap-3">
                      <button 
                        onClick={() => appendSequenceVal('P')}
                        disabled={engineStatus?.status === 'Recalibrando' || engineStatus?.disabled}
                        className="h-14 bg-player-blue/10 hover:bg-player-blue/15 border-2 border-player-blue active:scale-95 disabled:opacity-20 disabled:pointer-events-none text-player-blue font-bold rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center"
                      >
                        <span className="text-base font-display font-extrabold leading-none">P 🔵</span>
                        <span className="text-[7.5px] tracking-widest font-mono font-bold mt-1 uppercase">PLAYER</span>
                      </button>

                      <button 
                        onClick={() => appendSequenceVal('B')}
                        disabled={engineStatus?.status === 'Recalibrando' || engineStatus?.disabled}
                        className="h-14 bg-banker-red/10 hover:bg-banker-red/15 border-2 border-banker-red active:scale-95 disabled:opacity-20 disabled:pointer-events-none text-banker-red font-bold rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center"
                      >
                        <span className="text-base font-display font-extrabold leading-none">B 🔴</span>
                        <span className="text-[7.5px] tracking-widest font-mono font-bold mt-1 uppercase">BANKER</span>
                      </button>

                      <button 
                        onClick={() => appendSequenceVal('T')}
                        disabled={engineStatus?.status === 'Recalibrando' || engineStatus?.disabled}
                        className="h-14 bg-tie-yellow/10 hover:bg-tie-yellow/15 border-2 border-tie-yellow active:scale-95 disabled:opacity-20 disabled:pointer-events-none text-tie-yellow font-bold rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center"
                      >
                        <span className="text-base font-display font-extrabold leading-none">T 🟡</span>
                        <span className="text-[7.5px] tracking-widest font-mono font-bold mt-1 uppercase">TIE</span>
                      </button>
                    </div>

                    {/* Active Saved Sequence Display */}
                    <div className="space-y-1.5">
                      <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider ml-1">Sequência Ativa Memorizada:</span>
                      <div className="bg-[#0b0e11] rounded-xl p-3 border border-slate-800/80 min-h-[48px] flex flex-wrap items-center gap-1.5">
                        {inputSequence.length === 0 ? (
                          <span className="text-[10px] text-slate-600 font-mono italic">Adicione rodadas usando os botões acima... Ex: 🔵 🔴 🔵 🟡</span>
                        ) : (
                          inputSequence.map((char, index) => (
                            <div key={index} className="flex items-center gap-1">
                              {index > 0 && <span className="text-[8px] text-slate-700 font-bold">➜</span>}
                              <span className={`w-6 h-6 rounded-md font-mono font-extrabold text-[11px] flex items-center justify-center ${
                                char === 'P' ? 'bg-player-blue/20 border border-player-blue/40 text-player-blue' :
                                char === 'B' ? 'bg-banker-red/20 border border-banker-red/40 text-banker-red' :
                                'bg-tie-yellow/20 border border-tie-yellow/40 text-tie-yellow'
                              }`}>
                                {char}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Utilities controls toolbar */}
                    <div className="flex justify-between items-center gap-2">
                      <div className="flex gap-2">
                        <button 
                          onClick={backspaceSequence}
                          disabled={inputSequence.length === 0 || engineStatus?.status === 'Recalibrando' || engineStatus?.disabled}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-750 disabled:opacity-30 text-[10px] text-slate-300 font-bold rounded-lg cursor-pointer flex items-center gap-1 border-0 transition-opacity"
                        >
                          <RotateCcw size={10} /> Apagar Último
                        </button>
                        <button 
                          onClick={clearSequence}
                          disabled={inputSequence.length === 0 || engineStatus?.status === 'Recalibrando' || engineStatus?.disabled}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-750 disabled:opacity-30 text-[10px] text-slate-300 font-bold rounded-lg cursor-pointer border-0 transition-opacity"
                        >
                          Limpar Tudo
                        </button>
                      </div>

                      <button 
                        onClick={applyRandomPreset}
                        disabled={engineStatus?.status === 'Recalibrando' || engineStatus?.disabled}
                        className="px-3 py-2 bg-[#0b0e11] hover:bg-slate-900 border border-slate-800 disabled:opacity-20 text-[10px] text-slate-400 font-bold rounded-lg cursor-pointer transition-colors"
                      >
                        Padrão Aleatório
                      </button>
                    </div>

                    <button 
                      onClick={handlePredict}
                      disabled={isCalculating || inputSequence.length < 4 || engineStatus?.status === 'Recalibrando' || engineStatus?.disabled}
                      className="w-full py-3.5 bg-gradient-to-r from-player-blue to-blue-700 disabled:from-slate-800 disabled:to-slate-850 disabled:text-slate-600 disabled:opacity-40 hover:shadow-lg active:scale-[0.99] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer border-0 mt-2"
                    >
                      {isCalculating ? (
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="animate-spin" size={14} />
                          <span className="animate-pulse">Analisando padrões...</span>
                        </div>
                      ) : engineStatus?.status === 'Recalibrando' ? (
                        `Bloqueado: Recalibrando (${formatTimeRemaining(engineStatus.timeRemainingSeconds)})`
                      ) : engineStatus?.disabled ? (
                        'Bloqueado: Motor Estatístico Indisponível'
                      ) : inputSequence.length < 4 ? (
                        `Necessário no mínimo 4 rodadas (Inseridas: ${inputSequence.length})`
                      ) : (
                        'Analisar Probabilidades ⚡'
                      )}
                    </button>
                  </div>

                  {/* Calculated Active Prediction / Consensual Signal Output Display */}
                  {isCalculating ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#151a21] border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4 min-h-[220px]"
                    >
                      <RefreshCw className="animate-spin text-player-blue" size={32} />
                      <div className="text-center space-y-1.5">
                        <span className="text-xs font-bold text-white tracking-wide block animate-pulse">
                          Analisando padrões...
                        </span>
                        <p className="text-[10px] text-slate-500 font-mono">
                          Processando Cadeias de Markov, Bayes e Tendências em segundo plano
                        </p>
                      </div>
                      <div className="w-24 bg-slate-950 h-1 rounded-full overflow-hidden">
                        <div className="bg-player-blue h-full w-2/3 animate-pulse rounded-full" />
                      </div>
                    </motion.div>
                  ) : userStats?.ultimoResultado && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 space-y-4"
                    >
                      <div className="border-b border-slate-800 pb-3.5 flex justify-between items-center">
                        <div>
                          <span className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block">Relatório Consensual</span>
                          <span className="text-[8px] font-mono text-slate-600">Sinal ID: #{userStats.ultimoResultado.id}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full font-mono font-bold text-[8px] border ${
                          userStats.ultimoResultado.confianca === 'ALTA' ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' :
                          userStats.ultimoResultado.confianca === 'MÉDIA' ? 'bg-amber-500/10 border-amber-500/25 text-amber-400' :
                          'bg-red-500/10 border-red-500/25 text-red-400'
                        }`}>
                          CONFIANÇA {userStats.ultimoResultado.confianca}
                        </span>
                      </div>

                      {/* Display prediction card with official colored layout */}
                      <div className="p-4 bg-[#0b0e11] rounded-xl border border-slate-800 text-center relative overflow-hidden">
                        <div className="space-y-1 relative z-10">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">RECOMENDAÇÃO DE ENTRADA</span>
                          
                          {/* Player */}
                          {userStats.ultimoResultado.previsao === 'PLAYER' && (
                            <div className="space-y-1">
                              <h2 className="font-display font-extrabold text-2xl tracking-tight text-player-blue">
                                🔵 PLAYER
                              </h2>
                              <p className="text-[10px] text-slate-300 font-sans max-w-xs mx-auto">
                                Confiança: <span className="font-bold text-white">{userStats.ultimoResultado.probabilidades.PLAYER}%</span>. Recomendação: <span className="text-emerald-400 font-bold">PODE OPERAR</span>. Alta probabilidade estatística.
                              </p>
                            </div>
                          )}

                          {/* Banker */}
                          {userStats.ultimoResultado.previsao === 'BANKER' && (
                            <div className="space-y-1">
                              <h2 className="font-display font-extrabold text-2xl tracking-tight text-banker-red">
                                🔴 BANKER
                              </h2>
                              <p className="text-[10px] text-slate-300 font-sans max-w-xs mx-auto">
                                Confiança: <span className="font-bold text-white">{userStats.ultimoResultado.probabilidades.BANKER}%</span>. Recomendação: <span className="text-emerald-400 font-bold">PODE OPERAR</span>.
                              </p>
                            </div>
                          )}

                          {/* Tie */}
                          {userStats.ultimoResultado.previsao === 'TIE' && (
                            <div className="space-y-1">
                              <h2 className="font-display font-extrabold text-2xl tracking-tight text-tie-yellow">
                                🟡 TIE
                              </h2>
                              <p className="text-[10px] text-slate-300 font-sans max-w-xs mx-auto">
                                Confiança: <span className="font-bold text-white">{userStats.ultimoResultado.probabilidades.TIE}%</span>. Recomendação: <span className="text-emerald-400 font-bold">PODE OPERAR</span>.
                              </p>
                            </div>
                          )}

                          {/* Não apostar */}
                          {userStats.ultimoResultado.previsao === 'NÃO APOSTAR' && (
                            <div className="space-y-1">
                              <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-400">
                                ⚠️ NÃO OPERAR
                              </h2>
                              <p className="text-[10px] text-slate-300 font-sans max-w-xs mx-auto">
                                Confiança insuficiente. Aguardar novas rodadas. Risco elevado.
                              </p>
                            </div>
                          )}

                          <div className="flex justify-center gap-4 mt-3 pt-2.5 border-t border-slate-900 text-[9px] font-mono text-slate-500">
                            <div>
                              SINAL: <span className="text-slate-300 font-bold">{userStats.ultimoResultado.sinal}</span>
                            </div>
                            <div>|</div>
                            <div>
                              DIRETRIZ: <span className="text-slate-300 font-bold">{userStats.ultimoResultado.dominante}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Probabilities progress meters */}
                      <div className="space-y-2.5">
                        <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Probabilidades Ponderadas:</span>
                        
                        <div className="space-y-2 font-mono text-[10px]">
                          {/* Player */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center font-bold">
                              <span className="text-player-blue">🔵 PLAYER</span>
                              <span className="text-slate-300">{userStats.ultimoResultado.probabilidades.PLAYER}%</span>
                            </div>
                            <div className="w-full bg-[#0b0e11] h-2.5 rounded-full overflow-hidden border border-slate-800">
                              <div 
                                className="bg-player-blue h-full rounded-full transition-all duration-500" 
                                style={{ width: `${userStats.ultimoResultado.probabilidades.PLAYER}%` }}
                              ></div>
                            </div>
                          </div>

                          {/* Banker */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center font-bold">
                              <span className="text-banker-red">🔴 BANKER</span>
                              <span className="text-slate-300">{userStats.ultimoResultado.probabilidades.BANKER}%</span>
                            </div>
                            <div className="w-full bg-[#0b0e11] h-2.5 rounded-full overflow-hidden border border-slate-800">
                              <div 
                                className="bg-banker-red h-full rounded-full transition-all duration-500" 
                                style={{ width: `${userStats.ultimoResultado.probabilidades.BANKER}%` }}
                              ></div>
                            </div>
                          </div>

                          {/* Tie */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center font-bold">
                              <span className="text-tie-yellow">🟡 TIE</span>
                              <span className="text-slate-300">{userStats.ultimoResultado.probabilidades.TIE}%</span>
                            </div>
                            <div className="w-full bg-[#0b0e11] h-2.5 rounded-full overflow-hidden border border-slate-800">
                              <div 
                                className="bg-tie-yellow h-full rounded-full transition-all duration-500" 
                                style={{ width: `${userStats.ultimoResultado.probabilidades.TIE}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Conversational Explanation block */}
                      <div className="space-y-1.5">
                        <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Análise Detalhada dos Padrões (IA):</span>
                        <div className="bg-[#0b0e11] rounded-xl p-3.5 border border-slate-800/80 text-xs text-slate-300 leading-relaxed text-justify">
                          {userStats.ultimoResultado.explicacao}
                        </div>
                      </div>

                      {/* Result Confirmation outcome widget */}
                      {userStats.ultimoResultado.resultadoReal === null && (
                        <div className="bg-[#0b0e11] p-3 rounded-xl border border-slate-800 space-y-2">
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider text-center">Registe o Resultado da rodada real:</p>
                          <div className="grid grid-cols-3 gap-2">
                            <button 
                              onClick={() => handleRegisterResult('PLAYER')}
                              className="py-2.5 bg-player-blue/15 hover:bg-player-blue/20 border border-player-blue/35 text-player-blue font-bold text-xs rounded-xl cursor-pointer"
                            >
                              🔵 PLAYER
                            </button>
                            <button 
                              onClick={() => handleRegisterResult('BANKER')}
                              className="py-2.5 bg-banker-red/15 hover:bg-banker-red/20 border border-banker-red/35 text-banker-red font-bold text-xs rounded-xl cursor-pointer"
                            >
                              🔴 BANKER
                            </button>
                            <button 
                              onClick={() => handleRegisterResult('TIE')}
                              className="py-2.5 bg-tie-yellow/15 hover:bg-tie-yellow/20 border border-tie-yellow/35 text-tie-yellow font-bold text-xs rounded-xl cursor-pointer"
                            >
                              🟡 TIE
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                </motion.div>
              )}

              {/* TAB 3: CLIENT INDIVIDUAL HISTORY */}
              {activeTab === 'historico' && (
                <motion.div
                  key="user_historico_tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-bold text-sm">Historial de Operações</h3>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider">Registos de Sinais Individuais</p>
                    </div>
                    <button 
                      onClick={fetchHistory}
                      className="p-2 bg-[#151a21] border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Sincronizar"
                    >
                      <RefreshCw size={12} />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {history.length > 0 ? (
                      history.map((rec) => (
                        <div key={rec.id} className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 space-y-3 text-xs relative">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <span className={`font-bold font-display ${
                                rec.previsao === 'PLAYER' ? 'text-player-blue' :
                                rec.previsao === 'BANKER' ? 'text-banker-red' :
                                rec.previsao === 'TIE' ? 'text-tie-yellow' : 'text-slate-400'
                              }`}>
                                {rec.previsao === 'PLAYER' && '🔵 PLAYER'}
                                {rec.previsao === 'BANKER' && '🔴 BANKER'}
                                {rec.previsao === 'TIE' && '🟡 TIE'}
                                {rec.previsao === 'NÃO APOSTAR' && '⚠️ NÃO OPERAR'}
                              </span>
                              <div className="flex items-center gap-1.5 text-[8.5px] text-slate-500 font-mono leading-none">
                                <span>{rec.data} {rec.hora}</span>
                                <span>•</span>
                                <span>ID: #{rec.id}</span>
                              </div>
                            </div>

                            <div>
                              {rec.resultadoReal ? (
                                <span className={`px-2 py-0.5 rounded font-mono font-bold text-[8.5px] border ${
                                  rec.winLoss === 'WIN' ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' :
                                  rec.winLoss === 'LOSS' ? 'bg-red-500/15 border-red-500/25 text-red-400' :
                                  'bg-slate-800 border-slate-700 text-slate-400'
                                }`}>
                                  {rec.winLoss || 'NULA'}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-tie-yellow/10 border border-tie-yellow/20 text-tie-yellow text-[8.5px] font-bold animate-pulse font-mono">
                                  REGISTAR
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="bg-[#0b0e11] rounded-xl p-3 font-mono text-[9.5px] border border-slate-800 space-y-1.5">
                            <div>
                              <span className="text-slate-500">ENTRADA:</span> <span className="text-slate-300 font-bold">{rec.input}</span>
                            </div>
                            <div className="flex gap-4 text-[9px] text-slate-500 font-bold border-t border-slate-900 pt-1">
                              <span>PLAYER: {rec.probabilidades.PLAYER}%</span>
                              <span>BANKER: {rec.probabilidades.BANKER}%</span>
                              <span>TIE: {rec.probabilidades.TIE}%</span>
                            </div>
                          </div>

                          {/* Historical outcome registrator block inline if empty */}
                          {rec.resultadoReal === null && (
                            <div className="pt-2.5 border-t border-slate-800 flex flex-col gap-1.5">
                              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Qual foi o resultado real desta rodada?</span>
                              <div className="grid grid-cols-3 gap-2">
                                <button 
                                  onClick={() => handleRegisterResultHistory(rec.id, 'PLAYER')}
                                  className="py-1.5 bg-player-blue/10 hover:bg-player-blue/20 border border-player-blue/20 text-player-blue font-bold text-[9px] rounded-lg transition-all"
                                >
                                  🔵 Player
                                </button>
                                <button 
                                  onClick={() => handleRegisterResultHistory(rec.id, 'BANKER')}
                                  className="py-1.5 bg-banker-red/10 hover:bg-banker-red/20 border border-banker-red/20 text-banker-red font-bold text-[9px] rounded-lg transition-all"
                                >
                                  🔴 Banker
                                </button>
                                <button 
                                  onClick={() => handleRegisterResultHistory(rec.id, 'TIE')}
                                  className="py-1.5 bg-tie-yellow/10 hover:bg-tie-yellow/20 border border-tie-yellow/20 text-tie-yellow font-bold text-[9px] rounded-lg transition-all"
                                >
                                  🟡 Tie
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-8 bg-[#151a21]/40 border border-slate-800/60 rounded-3xl text-center text-xs text-slate-500">
                        Nenhum registo no histórico de análises.
                      </div>
                    )}
                  </div>

                </motion.div>
              )}

              {/* TAB 4: CLIENT ACCOUNT/PROFILE DETAILS */}
              {activeTab === 'perfil' && (
                <motion.div
                  key="user_perfil_tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  <div className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 text-center space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-player-blue to-blue-500 mx-auto flex items-center justify-center shadow-lg">
                      <UserIcon size={28} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-sm">{user.nome || 'Utilizador Premium'}</h3>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">{user.email}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-800 text-left text-xs font-mono">
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[8px] text-slate-500 block uppercase font-sans">Palavra-passe</span>
                        <span className="text-slate-300 font-bold block mt-0.5">••••••••</span>
                      </div>
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[8px] text-slate-500 block uppercase font-sans">Contacto</span>
                        <span className="text-slate-300 font-bold block mt-0.5 truncate">{user.telefone || 'N/D'}</span>
                      </div>
                    </div>
                  </div>

                  {/* License stats parameters */}
                  <div className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
                      <Shield size={12} className="text-player-blue" /> Detalhes de Acesso da Licença
                    </h4>

                    <div className="space-y-2 text-[10.5px] font-mono">
                      <div className="flex justify-between py-1 border-b border-slate-800/60">
                        <span className="text-slate-500">Estado da Licença:</span>
                        <span className="text-emerald-400 font-bold">ATIVA ✓</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800/60">
                        <span className="text-slate-500">Dias Totais de Licença:</span>
                        <span className="text-slate-300 font-bold">{user.diasDeAcesso} Dias</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800/60">
                        <span className="text-slate-500">Data de Expiração:</span>
                        <span className="text-slate-300 font-bold">{new Date(user.dataExpiracao).toLocaleDateString('pt-PT')}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500">Último Acesso Registado:</span>
                        <span className="text-slate-400 font-bold">{user.ultimoAcesso ? formatIsoDate(user.ultimoAcesso) : 'Agora'}</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleLogout}
                    className="w-full py-3 bg-red-600/10 hover:bg-red-600/15 border border-red-500/20 hover:border-red-500/40 text-red-400 font-bold text-xs rounded-xl transition-all cursor-pointer mt-2 flex items-center justify-center gap-1.5"
                  >
                    <LogOut size={14} /> Terminar Sessão (Logout)
                  </button>

                </motion.div>
              )}

            </AnimatePresence>
          )}

          {/* ========================================================= */}
          {/* ADMINISTRATOR VIEWS */}
          {/* ========================================================= */}
          {user.role === 'admin' && (
            <AnimatePresence mode="wait">
              
              {/* ADMIN TAB 1: ADMIN GENERAL DASHBOARD */}
              {activeTab === 'admin_dashboard' && (
                <motion.div
                  key="admin_dashboard_tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-5"
                >
                  <div className="space-y-0.5">
                    <h3 className="text-white font-bold text-sm">Resumo Geral do Sistema</h3>
                    <p className="text-[10px] text-slate-400">Dados acumulados de volume de sinais, utilizadores registados e assertividade global.</p>
                  </div>

                  {/* ENGINE HEALTH EMERGENCY ALERT BANNER */}
                  {engineStatus?.consecutiveLosses >= 3 && (
                    <div className="bg-red-950/60 border-2 border-red-500 rounded-2xl p-4 space-y-3 relative overflow-hidden animate-pulse">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="text-red-500 shrink-0 mt-0.5 animate-bounce" size={24} />
                        <div className="space-y-1">
                          <h4 className="text-white font-extrabold text-xs tracking-wider flex items-center gap-1.5 leading-none">
                            🚨 CRITICAL ENGINE HEALTH ALERT!
                          </h4>
                          <p className="text-[10px] text-slate-200 leading-normal text-justify">
                            Sempre que um administrador inicia sessão, o sistema monitoriza a integridade do motor. Foram detetados <strong>{engineStatus.consecutiveLosses} LOSS consecutivos</strong>. O motor entrou em Modo de Proteção e necessita de recalibração para proteger os utilizadores.
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 pt-1">
                        <button 
                          onClick={() => handleEngineControl('restart', 'Recalibração forçada devido a alerta de saúde')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[9px] rounded-lg cursor-pointer border-0 uppercase flex items-center gap-1"
                        >
                          <RefreshCw size={9} className="animate-spin" /> Recomeçar e Limpar LOSS
                        </button>
                        <button 
                          onClick={() => handleEngineControl('disable', 'Desativado administrativamente por alerta de perdas')}
                          className="px-3 py-1.5 bg-red-700 hover:bg-red-600 text-white font-extrabold text-[9px] rounded-lg cursor-pointer border-0 uppercase flex items-center gap-1"
                        >
                          <Lock size={9} /> Desligar Motor
                        </button>
                      </div>
                    </div>
                  )}

                  {/* COMPREHENSIVE STATISTICAL ENGINE STATUS & CONTROL CENTER */}
                  <div className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
                      <div className="space-y-0.5">
                        <span className="text-[8.5px] uppercase tracking-wider font-bold text-slate-500 font-mono">Motor de Previsões</span>
                        <h4 className="text-white font-bold text-xs flex items-center gap-1.5">
                          <Activity size={12} className="text-player-blue" />
                          Controlo do Motor Estatístico
                        </h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded font-mono font-bold text-[8.5px] border ${
                        engineStatus?.disabled ? 'bg-red-500/15 border-red-500/25 text-red-400' :
                        engineStatus?.status === 'Recalibrando' ? 'bg-amber-500/15 border-amber-500/25 text-amber-400 animate-pulse' :
                        'bg-emerald-500/15 border-emerald-500/25 text-emerald-400'
                      }`}>
                        {engineStatus?.disabled ? '● OFFLINE' :
                         engineStatus?.status === 'Recalibrando' ? '● RECALIBRANDO' :
                         '● ONLINE'}
                      </span>
                    </div>

                    {/* Operational indicators grid */}
                    <div className="grid grid-cols-2 gap-3.5 text-[10.5px] font-mono">
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-850">
                        <span className="text-[7.5px] text-slate-500 block uppercase font-sans">CONSECUTIVE LOSSES</span>
                        <span className={`font-bold block mt-0.5 ${engineStatus?.consecutiveLosses >= 3 ? 'text-red-400' : 'text-slate-300'}`}>
                          {engineStatus?.consecutiveLosses || 0} / 3
                        </span>
                      </div>
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-850">
                        <span className="text-[7.5px] text-slate-500 block uppercase font-sans">PAUSE REMAINING</span>
                        <span className={`font-bold block mt-0.5 ${engineStatus?.timeRemainingSeconds > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                          {engineStatus?.timeRemainingSeconds > 0 ? formatTimeRemaining(engineStatus.timeRemainingSeconds) : 'Sem pausa'}
                        </span>
                      </div>
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-850">
                        <span className="text-[7.5px] text-slate-500 block uppercase font-sans">Última Previsão</span>
                        <span className="text-slate-300 font-bold block mt-0.5 truncate">
                          {engineStatus?.lastPrediction || 'Nenhuma'}
                        </span>
                      </div>
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-850">
                        <span className="text-[7.5px] text-slate-500 block uppercase font-sans">Último WIN</span>
                        <span className="text-emerald-400 font-bold block mt-0.5 truncate text-[9px]">
                          {engineStatus?.lastWin ? new Date(engineStatus.lastWin).toLocaleTimeString('pt-PT') : 'N/D'}
                        </span>
                      </div>
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-850">
                        <span className="text-[7.5px] text-slate-500 block uppercase font-sans">Último LOSS</span>
                        <span className="text-red-400 font-bold block mt-0.5 truncate text-[9px]">
                          {engineStatus?.lastLoss ? new Date(engineStatus.lastLoss).toLocaleTimeString('pt-PT') : 'N/D'}
                        </span>
                      </div>
                      <div className="bg-[#0b0e11] p-2.5 rounded-xl border border-slate-850">
                        <span className="text-[7.5px] text-slate-500 block uppercase font-sans">Precisão Atual</span>
                        <span className="text-player-blue font-bold block mt-0.5">
                          {engineStatus?.accuracy !== undefined ? `${engineStatus.accuracy}%` : '--'}
                        </span>
                      </div>
                    </div>

                    {/* Quick action buttons row */}
                    <div className="space-y-2 pt-1 border-t border-slate-850">
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => handleEngineControl('enable', 'Ativado manualmente pelo painel')}
                          disabled={!engineStatus?.disabled}
                          className="py-2.5 bg-emerald-600/10 hover:bg-emerald-600/15 border border-emerald-500/20 text-emerald-400 font-bold text-[10px] rounded-xl cursor-pointer disabled:opacity-20 disabled:pointer-events-none uppercase tracking-wider flex items-center justify-center gap-1"
                        >
                          🟢 Ligar Motor
                        </button>
                        <button 
                          onClick={() => handleEngineControl('disable', 'Desativado administrativamente pelo painel')}
                          disabled={engineStatus?.disabled}
                          className="py-2.5 bg-red-600/10 hover:bg-red-600/15 border border-red-500/20 text-red-400 font-bold text-[10px] rounded-xl cursor-pointer disabled:opacity-20 disabled:pointer-events-none uppercase tracking-wider flex items-center justify-center gap-1"
                        >
                          🔴 Desligar Motor
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => handleEngineControl('restart', 'Reinicialização e calibração forçada')}
                          className="py-2.5 bg-blue-600/10 hover:bg-blue-600/15 border border-blue-500/20 text-blue-400 font-bold text-[10px] rounded-xl cursor-pointer uppercase tracking-wider flex items-center justify-center gap-1"
                        >
                          🔄 Reiniciar Motor
                        </button>
                        <button 
                          onClick={() => handleEngineControl('maintain', 'Modo manutenção ativado')}
                          className="py-2.5 bg-amber-600/10 hover:bg-amber-600/15 border border-amber-500/20 text-amber-400 font-bold text-[10px] rounded-xl cursor-pointer uppercase tracking-wider flex items-center justify-center gap-1"
                        >
                          🛠️ Manutenção
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Admins KPI grid cards */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#151a21] border border-slate-800 rounded-xl p-3 flex justify-between items-center relative overflow-hidden h-20">
                      <div>
                        <span className="text-[8.5px] uppercase tracking-wider font-bold text-slate-500">Contas Ativas</span>
                        <span className="text-lg font-display font-extrabold text-white block mt-1">
                          {adminStats ? adminStats.activeUsers : '--'}
                        </span>
                      </div>
                      <UserCheck size={20} className="text-player-blue opacity-25" />
                    </div>

                    <div className="bg-[#151a21] border border-slate-800 rounded-xl p-3 flex justify-between items-center relative overflow-hidden h-20">
                      <div>
                        <span className="text-[8.5px] uppercase tracking-wider font-bold text-slate-500">Licenças Expiradas</span>
                        <span className="text-lg font-display font-extrabold text-banker-red block mt-1">
                          {adminStats ? adminStats.expiredLicenses : '--'}
                        </span>
                      </div>
                      <AlertTriangle size={20} className="text-banker-red opacity-25" />
                    </div>

                    <div className="bg-[#151a21] border border-slate-800 rounded-xl p-3 flex justify-between items-center relative overflow-hidden h-20">
                      <div>
                        <span className="text-[8.5px] uppercase tracking-wider font-bold text-slate-500">Contas Bloqueadas</span>
                        <span className="text-lg font-display font-extrabold text-amber-500 block mt-1">
                          {adminStats ? adminStats.blockedUsers : '--'}
                        </span>
                      </div>
                      <Lock size={18} className="text-amber-500 opacity-25" />
                    </div>

                    <div className="bg-[#151a21] border border-slate-800 rounded-xl p-3 flex justify-between items-center relative overflow-hidden h-20">
                      <div>
                        <span className="text-[8.5px] uppercase tracking-wider font-bold text-slate-500">Assertividade Global</span>
                        <span className="text-lg font-display font-extrabold text-emerald-400 block mt-1">
                          {adminStats ? `${adminStats.globalAccuracy}%` : '--'}
                        </span>
                      </div>
                      <Percent size={18} className="text-emerald-400 opacity-25" />
                    </div>
                  </div>

                  {/* Cumulative calculations */}
                  <div className="bg-[#151a21] border border-slate-800 rounded-xl p-4 flex justify-between items-center">
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold block">Historial do Motor Híbrido</span>
                      <h4 className="text-white font-bold text-xs">Total Sinais de Análise</h4>
                      <p className="text-[9.5px] text-slate-400 leading-none">Processados pelo motor estatístico.</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-display font-extrabold text-player-blue block leading-none">
                        {adminStats ? adminStats.totalAnalyses : '--'}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold">Consultas</span>
                    </div>
                  </div>

                  {/* Interactive Graphical usage chart */}
                  <div className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 font-mono">Consumo de Sinal (Últimos 7 dias)</span>
                      <span className="text-[8px] text-slate-500 font-mono">Pico 24h</span>
                    </div>

                    {/* Chart visual representation built via direct styled divs for production solidity */}
                    <div className="h-28 flex items-end justify-between pt-5 px-3 bg-[#0b0e11] rounded-xl border border-slate-800/80 relative">
                      <div className="absolute top-2 left-2 text-[8px] font-mono text-slate-500">Volume de Consultas / Hora</div>
                      
                      {/* Mon */}
                      <div className="flex flex-col items-center gap-1 w-8">
                        <div className="bg-player-blue/80 hover:bg-player-blue w-4 h-14 rounded-t transition-all"></div>
                        <span className="text-[7px] text-slate-500 font-mono">Seg</span>
                      </div>
                      {/* Tue */}
                      <div className="flex flex-col items-center gap-1 w-8">
                        <div className="bg-player-blue/80 hover:bg-player-blue w-4 h-10 rounded-t transition-all"></div>
                        <span className="text-[7px] text-slate-500 font-mono">Ter</span>
                      </div>
                      {/* Wed */}
                      <div className="flex flex-col items-center gap-1 w-8">
                        <div className="bg-player-blue/80 hover:bg-player-blue w-4 h-18 rounded-t transition-all"></div>
                        <span className="text-[7px] text-slate-500 font-mono">Qua</span>
                      </div>
                      {/* Thu */}
                      <div className="flex flex-col items-center gap-1 w-8">
                        <div className="bg-player-blue/80 hover:bg-player-blue w-4 h-12 rounded-t transition-all"></div>
                        <span className="text-[7px] text-slate-500 font-mono">Qui</span>
                      </div>
                      {/* Fri */}
                      <div className="flex flex-col items-center gap-1 w-8">
                        <div className="bg-player-blue/80 hover:bg-player-blue w-4 h-22 rounded-t transition-all"></div>
                        <span className="text-[7px] text-slate-500 font-mono">Sex</span>
                      </div>
                      {/* Sat */}
                      <div className="flex flex-col items-center gap-1 w-8">
                        <div className="bg-player-blue/80 hover:bg-player-blue w-4 h-16 rounded-t transition-all"></div>
                        <span className="text-[7px] text-slate-500 font-mono">Sáb</span>
                      </div>
                      {/* Sun */}
                      <div className="flex flex-col items-center gap-1 w-8">
                        <div className="bg-player-blue/80 hover:bg-player-blue w-4 h-20 rounded-t transition-all animate-pulse"></div>
                        <span className="text-[7px] text-slate-500 font-mono text-player-blue font-bold">Dom</span>
                      </div>
                    </div>
                  </div>

                  {/* Audit Quick view logs feed */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 font-mono">Auditoria Rápida</span>
                      <button 
                        onClick={() => setActiveTab('admin_logs')}
                        className="text-[9px] text-player-blue font-bold hover:underline"
                      >
                        Ver todos Logs
                      </button>
                    </div>

                    <div className="space-y-2">
                      {adminLogs.slice(0, 3).map((log) => (
                        <div key={log.id} className="bg-[#151a21] border border-slate-800 p-3 rounded-xl text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-300 font-display">{log.action}</span>
                            <span className="text-[8px] text-slate-500 font-mono">{formatIsoDate(log.timestamp)}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-mono leading-normal">{log.details}</p>
                          <div className="text-[8px] text-slate-600 font-mono">ADMIN: {log.adminEmail}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* ADMIN TAB 2: USER MANAGEMENT CRUD */}
              {activeTab === 'admin_users' && (
                <motion.div
                  key="admin_users_tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-bold text-sm">Gestão de Licenças</h3>
                      <p className="text-[10px] text-slate-500 leading-tight">Crie, ative, renove ou suspenda acessos de utilizadores.</p>
                    </div>
                    
                    <button 
                      onClick={() => {
                        setEditingUser(null);
                        setFormNome('');
                        setFormEmail('');
                        setFormPassword('');
                        setFormTelefone('');
                        setFormDias(30);
                        setFormEstado('Ativo');
                        setFormSuccessMessage('');
                        setFormErrorMessage('');
                        setUserFormOpen(true);
                      }}
                      className="px-2.5 py-1.5 bg-gradient-to-r from-player-blue to-blue-700 hover:shadow-lg text-white font-bold text-[10px] rounded-lg cursor-pointer border-0 flex items-center gap-1"
                    >
                      <Plus size={12} /> Novo Registo
                    </button>
                  </div>

                  {/* Interactive search bar */}
                  <div className="relative">
                    <Search className="absolute left-3 top-3 text-slate-500" size={12} />
                    <input
                      type="text"
                      placeholder="Filtrar por nome, email, telemóvel, estado..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-[#151a21] border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-600 outline-none focus:border-player-blue transition-colors"
                    />
                  </div>

                  {/* USER REGISTRATION FORM MODAL / PANEL */}
                  <AnimatePresence>
                    {userFormOpen && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-[#151a21] border border-slate-850 rounded-2xl p-4 space-y-4 overflow-hidden"
                      >
                        <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                          <h4 className="text-xs font-bold text-white uppercase flex items-center gap-1">
                            {editingUser ? <Edit2 size={11} /> : <PlusCircle size={11} />}
                            {editingUser ? 'Modificar Conta' : 'Criar Novo Utilizador'}
                          </h4>
                          <button 
                            onClick={() => setUserFormOpen(false)}
                            className="text-slate-500 hover:text-white text-xs cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>

                        <form onSubmit={editingUser ? handleUpdateUserSubmit : handleCreateUserSubmit} className="space-y-3.5 text-xs">
                          {formSuccessMessage && (
                            <div className="p-3 bg-emerald-950/80 border border-emerald-500/35 rounded-xl text-emerald-400 text-[10px] whitespace-pre-wrap leading-relaxed">
                              {formSuccessMessage}
                            </div>
                          )}

                          {formErrorMessage && (
                            <div className="p-3 bg-red-950/80 border border-red-500/35 rounded-xl text-red-400 text-[10px]">
                              {formErrorMessage}
                            </div>
                          )}

                          <div className="space-y-1">
                            <label className="text-[9px] text-slate-400 font-bold uppercase block ml-0.5">Nome Completo *</label>
                            <input
                              type="text"
                              placeholder="Nome do Utilizador"
                              value={formNome}
                              onChange={(e) => setFormNome(e.target.value)}
                              className="w-full bg-[#0b0e11] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-player-blue"
                              required
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] text-slate-400 font-bold uppercase block ml-0.5">Email Registado *</label>
                              <input
                                type="email"
                                placeholder="exemplo@gmail.com"
                                value={formEmail}
                                onChange={(e) => setFormEmail(e.target.value)}
                                disabled={!!editingUser}
                                className="w-full bg-[#0b0e11] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-player-blue disabled:opacity-40"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] text-slate-400 font-bold uppercase block ml-0.5">
                                {editingUser ? 'Nova Palavra-passe' : 'Palavra-passe *'}
                              </label>
                              <input
                                type="text"
                                placeholder={editingUser ? 'Manter atual...' : 'Definir Senha'}
                                value={formPassword}
                                onChange={(e) => setFormPassword(e.target.value)}
                                className="w-full bg-[#0b0e11] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-player-blue"
                                required={!editingUser}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] text-slate-400 font-bold uppercase block ml-0.5">Contacto Telemóvel *</label>
                              <input
                                type="text"
                                placeholder="+351 999 999 999"
                                value={formTelefone}
                                onChange={(e) => setFormTelefone(e.target.value)}
                                className="w-full bg-[#0b0e11] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-player-blue"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] text-slate-400 font-bold uppercase block ml-0.5">Dias de Acesso (Licença)</label>
                              <input
                                type="number"
                                placeholder="30"
                                value={formDias}
                                onChange={(e) => setFormDias(Number(e.target.value))}
                                className="w-full bg-[#0b0e11] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-player-blue"
                                required
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] text-slate-400 font-bold uppercase block ml-0.5">Estado do Acesso</label>
                            <div className="flex gap-4">
                              <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="radio"
                                  name="estado"
                                  checked={formEstado === 'Ativo'}
                                  onChange={() => setFormEstado('Ativo')}
                                />
                                <span>Ativo</span>
                              </label>
                              <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="radio"
                                  name="estado"
                                  checked={formEstado === 'Bloqueado'}
                                  onChange={() => setFormEstado('Bloqueado')}
                                />
                                <span>Bloqueado</span>
                              </label>
                              <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="radio"
                                  name="estado"
                                  checked={formEstado === 'Pendente'}
                                  onChange={() => setFormEstado('Pendente')}
                                />
                                <span>Pendente</span>
                              </label>
                            </div>
                          </div>

                          <button 
                            type="submit"
                            disabled={formIsSubmitting}
                            className="w-full py-2.5 bg-gradient-to-r from-player-blue to-blue-700 hover:shadow-lg text-white font-bold text-xs rounded-xl uppercase tracking-wider cursor-pointer border-0 mt-1 flex justify-center items-center gap-1"
                          >
                            {formIsSubmitting ? (
                              <>
                                <RefreshCw size={12} className="animate-spin" />
                                <span>A processar...</span>
                              </>
                            ) : (
                              <span>{editingUser ? 'Atualizar Dados' : 'Gravar Registo'}</span>
                            )}
                          </button>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Users operational list */}
                  <div className="space-y-2.5">
                    {filteredUsersList.length > 0 ? (
                      filteredUsersList.map((u) => {
                        const isExpired = new Date(u.dataExpiracao) < new Date();
                        const daysLeft = Math.max(0, Math.ceil((new Date(u.dataExpiracao).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)));
                        
                        return (
                          <div key={u.email} className="bg-[#151a21] border border-slate-800 rounded-2xl p-4 space-y-3">
                            <div className="flex justify-between items-start">
                              <div className="truncate pr-2">
                                <h4 className="text-white font-bold text-xs truncate">
                                  {u.nome || 'Utilizador sem nome'}
                                </h4>
                                <span className="text-[10px] text-slate-400 block truncate">{u.email}</span>
                                <div className="flex items-center gap-2 text-[9px] text-slate-500 font-mono mt-1">
                                  <span className="flex items-center gap-0.5"><Phone size={8} /> {u.telefone}</span>
                                  <span>•</span>
                                  <span>Início: {new Date(u.dataCriacao).toLocaleDateString('pt-PT')}</span>
                                </div>
                              </div>

                              <div className="shrink-0 text-right">
                                <span className={`px-2 py-0.5 rounded font-mono font-bold text-[8.5px] border ${
                                  u.estado === 'Ativo' && !isExpired ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400' :
                                  isExpired ? 'bg-red-500/15 border-red-500/25 text-red-400' :
                                  u.estado === 'Bloqueado' ? 'bg-red-500/15 border-red-500/25 text-red-400' :
                                  'bg-amber-500/15 border-amber-500/25 text-amber-400'
                                }`}>
                                  {isExpired ? 'EXPIRADA' : u.estado}
                                </span>
                              </div>
                            </div>

                            <div className="bg-[#0b0e11] border border-slate-850 rounded-xl p-2.5 font-mono text-[9px] text-slate-400 flex justify-between">
                              <div>
                                <span className="text-slate-600">EXPIRAÇÃO:</span> <span className="text-slate-300 font-bold">{new Date(u.dataExpiracao).toLocaleDateString('pt-PT')}</span>
                              </div>
                              <div>
                                <span className="text-slate-600">RESTANTE:</span> <span className={`font-bold ${isExpired ? 'text-red-400' : 'text-tie-yellow'}`}>{daysLeft}d</span>
                              </div>
                            </div>

                            {/* Administrators direct control row */}
                            <div className="flex justify-between items-center pt-2 border-t border-slate-850">
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => handleEditUserClick(u)}
                                  className="p-1.5 bg-slate-800 hover:bg-slate-750 text-[9px] text-slate-300 font-bold rounded-lg cursor-pointer flex items-center gap-1 border-0"
                                >
                                  <Edit2 size={9} /> Editar
                                </button>
                                
                                <button 
                                  onClick={() => toggleUserActivation(u)}
                                  className={`p-1.5 text-[9px] font-bold rounded-lg cursor-pointer border-0 flex items-center gap-1 ${
                                    u.estado === 'Bloqueado' ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15' : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/15'
                                  }`}
                                >
                                  {u.estado === 'Bloqueado' ? <Unlock size={9} /> : <Lock size={9} />}
                                  {u.estado === 'Bloqueado' ? 'Desbloquear' : 'Bloquear'}
                                </button>
                              </div>

                              <button 
                                onClick={() => handleDeleteUserClick(u.email)}
                                className="p-1.5 bg-red-600/10 hover:bg-red-600/15 text-[9px] text-red-400 font-bold rounded-lg cursor-pointer border-0 flex items-center gap-1"
                              >
                                <Trash2 size={9} /> Eliminar
                              </button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-8 bg-[#151a21]/40 border border-slate-800/60 rounded-3xl text-center text-xs text-slate-500">
                        Nenhum utilizador corresponde à sua pesquisa.
                      </div>
                    )}
                  </div>

                </motion.div>
              )}

              {/* ADMIN TAB 3: SYSTEM AUDIT LOGS */}
              {activeTab === 'admin_logs' && (
                <motion.div
                  key="admin_logs_tab"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-bold text-sm">Registos de Auditoria</h3>
                      <p className="text-[10px] text-slate-500 mt-0.5">Ações registadas pelas contas de administração.</p>
                    </div>
                    <button 
                      onClick={fetchAdminLogs}
                      className="p-2 bg-[#151a21] border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <RefreshCw size={12} />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {adminLogs.length > 0 ? (
                      adminLogs.map((log) => (
                        <div key={log.id} className="bg-[#151a21] border border-slate-800 p-3.5 rounded-2xl text-xs space-y-1.5 relative overflow-hidden">
                          <div className="absolute top-0 left-0 right-0 h-0.5 bg-slate-800"></div>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-white font-display uppercase tracking-wide">{log.action}</span>
                            <span className="text-[8px] text-slate-500 font-mono">{formatIsoDate(log.timestamp)}</span>
                          </div>
                          <p className="text-[10px] text-slate-300 font-mono leading-relaxed">{log.details}</p>
                          <div className="flex justify-between items-center text-[8px] text-slate-500 font-mono pt-1">
                            <span>OPERADOR: {log.adminEmail}</span>
                            <span>ID: #{log.id}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 bg-[#151a21]/40 border border-slate-800/60 rounded-3xl text-center text-xs text-slate-500">
                        Nenhum log operacional guardado.
                      </div>
                    )}
                  </div>

                </motion.div>
              )}

            </AnimatePresence>
          )}

          {/* Persistent global footer rendered inside the viewport at the bottom of whichever tab is active */}
          <Footer />

        </main>

        {/* BOTTOM NAVIGATION BAR */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#151a21]/95 backdrop-blur-md border-t border-slate-800 h-16 flex items-center justify-around px-2 z-40">
          
          {user.role === 'user' ? (
            <>
              {/* Tab 1: Dashboard */}
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`flex flex-col items-center justify-center w-16 h-12 transition-all cursor-pointer ${
                  activeTab === 'dashboard' ? 'text-player-blue scale-105 font-bold' : 'text-slate-500'
                }`}
              >
                <Activity size={18} className={activeTab === 'dashboard' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                <span className="text-[9px] mt-1 tracking-tight">Painel</span>
              </button>

              {/* Tab 2: Live Predictor */}
              <button 
                onClick={() => setActiveTab('analise')}
                className={`flex flex-col items-center justify-center w-16 h-12 transition-all cursor-pointer ${
                  activeTab === 'analise' ? 'text-player-blue scale-105 font-bold' : 'text-slate-500'
                }`}
              >
                <PlusCircle size={18} className={activeTab === 'analise' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                <span className="text-[9px] mt-1 tracking-tight">Analisar</span>
              </button>

              {/* Tab 3: History */}
              <button 
                onClick={() => setActiveTab('historico')}
                className={`flex flex-col items-center justify-center w-16 h-12 transition-all cursor-pointer ${
                  activeTab === 'historico' ? 'text-player-blue scale-105 font-bold' : 'text-slate-500'
                }`}
              >
                <History size={18} className={activeTab === 'historico' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                <span className="text-[9px] mt-1 tracking-tight">Histórico</span>
              </button>

              {/* Tab 4: Account */}
              <button 
                onClick={() => setActiveTab('perfil')}
                className={`flex flex-col items-center justify-center w-16 h-12 transition-all cursor-pointer ${
                  activeTab === 'perfil' ? 'text-player-blue scale-105 font-bold' : 'text-slate-500'
                }`}
              >
                <UserIcon size={18} className={activeTab === 'perfil' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                <span className="text-[9px] mt-1 tracking-tight">Perfil</span>
              </button>
            </>
          ) : (
            <>
              {/* ADMIN TAB 1: Painel Geral overview */}
              <button 
                onClick={() => setActiveTab('admin_dashboard')}
                className={`flex flex-col items-center justify-center w-20 h-12 transition-all cursor-pointer ${
                  activeTab === 'admin_dashboard' ? 'text-amber-500 scale-105 font-bold' : 'text-slate-500'
                }`}
              >
                <Activity size={18} className={activeTab === 'admin_dashboard' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                <span className="text-[9px] mt-1 tracking-tight">Painel Geral</span>
              </button>

              {/* ADMIN TAB 2: Utilizadores (CRUD) */}
              <button 
                onClick={() => setActiveTab('admin_users')}
                className={`flex flex-col items-center justify-center w-20 h-12 transition-all cursor-pointer ${
                  activeTab === 'admin_users' ? 'text-amber-500 scale-105 font-bold' : 'text-slate-500'
                }`}
              >
                <Users size={18} className={activeTab === 'admin_users' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                <span className="text-[9px] mt-1 tracking-tight">Utilizadores</span>
              </button>

              {/* ADMIN TAB 3: Auditoria Logs */}
              <button 
                onClick={() => setActiveTab('admin_logs')}
                className={`flex flex-col items-center justify-center w-20 h-12 transition-all cursor-pointer ${
                  activeTab === 'admin_logs' ? 'text-amber-500 scale-105 font-bold' : 'text-slate-500'
                }`}
              >
                <FileText size={18} className={activeTab === 'admin_logs' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                <span className="text-[9px] mt-1 tracking-tight">Auditoria</span>
              </button>
            </>
          )}

        </nav>

      </div>
    </div>
  );
}
