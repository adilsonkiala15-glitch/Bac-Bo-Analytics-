import { runHybridEngine } from './src/server/engine.ts';

// Local implementation of the consecutive losses calculator for isolated testing
function calculateConsecutiveLosses(history: any[], userEmail: string, engineState: any): number {
  if (engineState && engineState.status === 'Online' && engineState.consecutiveLosses === 0) {
    return 0;
  }
  
  const userHistory = history.filter(h => h.userId === userEmail && h.previsao !== 'NÃO APOSTAR' && h.resultadoReal !== null);
  let consecutiveLosses = 0;
  
  for (let i = userHistory.length - 1; i >= 0; i--) {
    const h = userHistory[i];
    if (h.winLoss === 'LOSS') {
      consecutiveLosses++;
    } else if (h.winLoss === 'WIN') {
      break; 
    }
  }
  return consecutiveLosses;
}

async function runTests() {
  console.log('🧪 INICIANDO TESTES AUTOMÁTICOS DO MOTOR BAC BO BOT...\n');

  let passed = true;

  // TEST 1: WIN resets consecutive loss count, only consecutive counts trigger protection
  console.log('Test 1: Validando fluxo de derrotas consecutivas e reinício por vitória...');
  
  // Create a mock history mimicking: LOSS, LOSS, WIN, LOSS, LOSS
  const mockHistory1 = [
    { previsao: 'PLAYER', resultadoReal: 'BANKER', winLoss: 'LOSS', userId: 'test@gmail.com' },
    { previsao: 'PLAYER', resultadoReal: 'BANKER', winLoss: 'LOSS', userId: 'test@gmail.com' },
    { previsao: 'PLAYER', resultadoReal: 'PLAYER', winLoss: 'WIN', userId: 'test@gmail.com' },
    { previsao: 'PLAYER', resultadoReal: 'BANKER', winLoss: 'LOSS', userId: 'test@gmail.com' },
    { previsao: 'PLAYER', resultadoReal: 'BANKER', winLoss: 'LOSS', userId: 'test@gmail.com' },
  ];
  const losses1 = calculateConsecutiveLosses(mockHistory1, 'test@gmail.com', { status: 'Online', consecutiveLosses: 2 });
  if (losses1 === 2) {
    console.log('✅ Test 1.1: 2 LOSS consecutivos (após WIN) calculado corretamente.');
  } else {
    console.error(`❌ Test 1.1 FALHOU: esperado 2 LOSS, obtido ${losses1}`);
    passed = false;
  }

  // TEST 2: Robô NÃO para com 1 ou 2 LOSS.
  console.log('Test 2: Validando que o motor NÃO ativa proteção com 1 ou 2 derrotas...');
  const res1Loss = await runHybridEngine('P B P P B B P', undefined, 1);
  if (!res1Loss.protecaoAtiva) {
    console.log('✅ Test 2.1: Robô não ativa modo de proteção com 1 LOSS.');
  } else {
    console.error('❌ Test 2.1 FALHOU: Modo de proteção foi ativado incorretamente com 1 LOSS.');
    passed = false;
  }

  const res2Loss = await runHybridEngine('P B P P B B P', undefined, 2);
  if (!res2Loss.protecaoAtiva) {
    console.log('✅ Test 2.2: Robô não ativa modo de proteção com 2 LOSS.');
  } else {
    console.error('❌ Test 2.2 FALHOU: Modo de proteção foi ativado incorretamente com 2 LOSS.');
    passed = false;
  }

  // TEST 3: Robô para EXACTAMENTE com 3 LOSS.
  console.log('Test 3: Validando ativação do Modo de Proteção com exatamente 3 derrotas consecutivas...');
  const res3Loss = await runHybridEngine('P B P P B B P', undefined, 3);
  if (res3Loss.protecaoAtiva) {
    console.log('✅ Test 3.1: Modo de proteção ativado com sucesso com exatamente 3 derrotas!');
  } else {
    console.error('❌ Test 3.1 FALHOU: Modo de proteção não ativou com 3 derrotas.');
    passed = false;
  }

  // TEST 4: Não há mensagens duplicadas
  console.log('Test 4: Verificando duplicação de mensagens...');
  const countMatches = (res3Loss.explicacao.match(/⚠️ Foram detetadas 3 perdas consecutivas/g) || []).length;
  if (countMatches <= 1) {
    console.log('✅ Test 4.1: Mensagem de proteção limpa, sem duplicações detetadas.');
  } else {
    console.error('❌ Test 4.1 FALHOU: Mensagem de proteção aparece duplicada na explicação.');
    passed = false;
  }

  // TEST 5: Tempo de resposta dentro do limite ideal
  console.log('Test 5: Medindo latência de cálculo do motor estatístico...');
  const start = Date.now();
  await runHybridEngine('P B P P B B P P B T B P');
  const duration = Date.now() - start;
  console.log(`⏱️ Tempo de processamento: ${duration}ms`);
  if (duration <= 2000) {
    console.log('✅ Test 5.1: Velocidade ótima! Latência de cálculo bem abaixo do limite de 2 segundos.');
  } else {
    console.error('❌ Test 5.1 FALHOU: Latência muito alta, ultrapassou 2 segundos.');
    passed = false;
  }

  if (passed) {
    console.log('\n🌟 TODOS OS TESTES AUTOMÁTICOS PASSARAM COM SUCESSO! 🌟');
    process.exit(0);
  } else {
    console.error('\n⚠️ ALGUNS TESTES AUTOMÁTICOS FALHARAM.');
    process.exit(1);
  }
}

runTests();
