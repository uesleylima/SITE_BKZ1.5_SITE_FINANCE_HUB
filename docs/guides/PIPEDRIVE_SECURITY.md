# Segurança na Integração Pipedrive

Este documento detalha as medidas de segurança implementadas para a integração com o Pipedrive, focando especificamente no manuseio de tokens de API e testes de conexão.

## 🔒 Princípios de Segurança

1.  **Zero Persistência em Testes**: Durante a fase de teste (`PipedriveTestSecure`), o token nunca é salvo em banco de dados, localStorage ou cookies. Ele reside apenas na memória volátil do componente React durante a sessão.
2.  **Criptografia em Trânsito**: Todas as comunicações entre o cliente e o Pipedrive são intermediadas por uma Supabase Edge Function (`pipedrive-test-proxy`) via HTTPS (TLS 1.2+).
3.  **Proxy de Isolamento**: O frontend nunca chama a API do Pipedrive diretamente. Isso evita problemas de CORS e adiciona uma camada onde podemos sanitizar requisições.

## 🛠 Ferramenta de Teste Seguro

A ferramenta localizada em `src/components/Admin/PipedriveSetup/PipedriveTestSecure.jsx` permite validar credenciais antes de integrá-las definitivamente.

### Fluxo de Dados
1.  Usuário insere Token.
2.  Frontend valida formato (40 chars, hex).
3.  Frontend envia Token para `pipedrive-test-proxy`.
4.  Edge Function faz chamada ao Pipedrive (`/users/me`, etc).
5.  Edge Function retorna apenas sucesso/falha e metadados.
6.  Frontend exibe resultado e descarta o token se a página for recarregada.

## 🛡 Validação de Token

O utilitário `tokenValidator.js` aplica as seguintes regras:
-   **Comprimento**: Exatamente 40 caracteres.
-   **Charset**: Apenas [0-9a-f] (Hexadecimal).
-   **Sanitização**: Remove espaços em branco acidentais.

## 🚨 Plano de Resposta a Incidentes

Se houver suspeita de vazamento de um token:
1.  **Revogação Imediata**: O usuário deve ir ao painel do Pipedrive (Settings > API) e regenerar o token.
2.  **Atualização no Sistema**: O novo token deve ser inserido na configuração de integração.
3.  **Logs**: Verifique os logs da Edge Function no dashboard do Supabase para identificar uso anômalo.

## Checklist para Desenvolvedores

-   [ ] Nunca logar o token completo no console (`console.log`).
-   [ ] Usar sempre `tokenValidator.maskToken()` ao exibir referências visuais.
-   [ ] Manter a Edge Function atualizada com os IPs permitidos (se aplicável).