# Guia de Configuração Pipedrive - BKZ Capital

Este guia ajuda você a configurar, solucionar problemas e manter a integração do Pipedrive funcionando perfeitamente.

## 1. Como obter sua API Key

A chave de API é a "senha" que permite ao sistema BKZ acessar seu Pipedrive.

1.  Faça login no seu Pipedrive.
2.  Clique na sua foto de perfil (canto superior direito) e selecione **Ajustes**.
3.  No menu lateral esquerdo, vá em **Preferências Pessoais** > **API**.
4.  Você verá um campo "Seu token de API pessoal".
5.  Clique no botão **Copiar**.

> **Nota de Segurança:** Nunca envie esta chave por e-mail ou chat público. Se desconfiar que ela vazou, clique em "Gerar novo token" no Pipedrive e atualize no painel BKZ imediatamente.

## 2. Solução de Problemas Comuns

### Erro: "API Key inválida" ou formatação
O sistema aceita chaves contendo letras, números, traços e underscores.
A validação principal é feita tentando conectar ao Pipedrive. Se você receber um erro, verifique:
1.  Se copiou a chave inteira (sem faltar caracteres no final).
2.  Se não há espaços em branco no meio da chave.

### Erro: "Name must be given"
**Causa:** O sistema tentou criar um cliente (Person) no Pipedrive mas o campo nome estava vazio.
**Solução Aplicada:** O sistema foi atualizado para nunca enviar um nome vazio.
1.  Se o cliente tiver nome, usa-se o nome.
2.  Se não tiver nome mas tiver e-mail, usa-se a parte antes do @ (ex: `joao` de `joao@email.com`).
3.  Se não tiver nada, usa-se "Cliente Sem Nome".

### Erro 401: "Unauthorized"
**Causa:** A API Key salva no sistema está incorreta, expirou ou foi revogada.
**Como resolver:**
1.  Vá em **Admin > Integração Pipedrive**.
2.  Clique em **Configurar**.
3.  Cole sua API Key novamente (siga o passo 1 deste guia).
4.  Clique em **Testar e Continuar**.

### Erro 404: "Not Found" ou Domain Inválido
**Causa:** O sistema está tentando acessar um recurso que não existe, ou a URL da API está malformada.
**Como resolver:** Geralmente isso é interno do sistema, mas verifique se sua conta Pipedrive está ativa e se você tem permissão para ver "Negócios" e "Pessoas".

## 3. Monitoramento
No painel de integração, use a aba **Monitoramento** para ver:
- Taxa de sucesso das sincronizações.
- Lista dos últimos erros detalhados.
- Status do Webhook (que garante atualização em tempo real).

## 4. Teste Seguro
Use a aba **Diagnóstico Avançado** para rodar um teste completo sem alterar seus dados. Este teste verifica:
1.  Se a API Key é válida.
2.  Se o sistema consegue ler Negócios.
3.  Se o sistema consegue ler Pessoas.
4.  A velocidade da conexão (latência).