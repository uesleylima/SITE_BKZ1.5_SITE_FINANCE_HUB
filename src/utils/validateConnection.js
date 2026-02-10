
import { supabase } from '@/lib/customSupabaseClient';

/**
 * Script de Validação de Conectividade e Tratamento de Erros (PGRST116)
 * Este script simula as chamadas críticas que estavam falhando anteriormente.
 */
export const validateConnection = async () => {
  console.group('🔍 Validação de Conectividade Supabase');
  const results = {
    timestamp: new Date().toISOString(),
    connection: false,
    pgrst116_handled: false,
    data_integrity: false,
    latency_ms: 0
  };

  try {
    const start = performance.now();

    // 1. Teste Básico de Conexão
    console.log('1. Testando conexão básica...');
    const { data: healthCheck, error: healthError } = await supabase.from('users').select('count').limit(1);
    
    if (healthError) throw healthError;
    console.log('✅ Conexão estabelecida com sucesso.');
    results.connection = true;

    // 2. Teste de Tratamento PGRST116 (JSON returns none)
    // Simulando busca de configuração inexistente que costumava quebrar o Admin
    console.log('2. Testando tratamento de PGRST116...');
    const { data: configData, error: configError } = await supabase
      .from('integracao_pipedrive')
      .select('*')
      .eq('id', '00000000-0000-0000-0000-000000000000') // ID inexistente
      .maybeSingle(); // A correção chave: usar maybeSingle em vez de single

    if (configError) {
      console.error('❌ Erro retornado (Não deveria acontecer com maybeSingle):', configError);
      results.pgrst116_handled = false;
    } else {
      console.log('✅ PGRST116 evitado corretamente. Retorno:', configData); // Deve ser null
      results.pgrst116_handled = true;
    }

    // 3. Teste de Integridade de Dados do Admin
    console.log('3. Verificando acesso a dados do Admin...');
    const { count, error: countError } = await supabase
      .from('diagnosticos_financeiros')
      .select('*', { count: 'exact', head: true });

    if (countError) throw countError;
    console.log(`✅ Acesso confirmado. Total de diagnósticos: ${count}`);
    results.data_integrity = true;

    const end = performance.now();
    results.latency_ms = Math.round(end - start);

  } catch (err) {
    console.error('❌ Falha Crítica na Validação:', err);
  } finally {
    console.groupEnd();
    return results;
  }
};
