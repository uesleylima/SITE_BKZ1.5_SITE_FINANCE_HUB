# Checklist de Integração

## Implementado (✅)
- [x] Tabela `patrimonio_manual_assets` criada.
- [x] Tabela `patrimonio_snapshots` criada.
- [x] Tabela `chat_sessions` e `chat_messages` criadas.
- [x] Interface de Chat (Widget flutuante).
- [x] Lógica de "Modo Demo" para Fabi.
- [x] Aba de Patrimônio com Gráficos e Listas.
- [x] Serviço de cálculo de patrimônio total.

## Pronto para Integração (⏳)
- [ ] Deploy da Edge Function `fabi-chat` no Supabase (Requer CLI).
- [ ] Deploy da Edge Function `whatsapp-webhook` (Requer conta Meta).

## Requer Configuração do Usuário (🔑)
- [ ] Adicionar `VITE_OPENAI_API_KEY` no `.env.local`.
- [ ] Configurar chaves de produção no Supabase Dashboard.