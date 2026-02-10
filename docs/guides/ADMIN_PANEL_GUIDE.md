# 📚 Manual do Painel Administrativo - BKZ Capital Hub

**Link de Acesso Rápido:** [https://[SEU-DOMINIO]/admin](https://[SEU-DOMINIO]/admin)  
*(Nota: Você precisa estar logado com uma conta de administrador para acessar)*

---

## 🎯 Introdução

Este manual foi criado para guiar você, especialista ou administrador, no uso completo do Painel de Controle do BKZ Capital Hub. Aqui você aprenderá como adicionar, editar e remover conteúdos que aparecem para os clientes na plataforma.

O Painel Administrativo é o "cérebro" do sistema de conteúdo. Tudo que você cadastra aqui aparece instantaneamente para os usuários nas respectivas seções (Acelerador, Investimentos, etc.).

---

## 🚀 1. Como Acessar o Painel

Existem duas formas de chegar ao painel:

1. **Via Menu Lateral:**
   - Faça login na plataforma.
   - No menu lateral esquerdo, role até o final.
   - Clique na opção **"Painel Admin"** (ícone de escudo).

2. **Via URL Direta:**
   - Digite `/admin` ao final do endereço do seu site no navegador.

---

## 🛠️ 2. Guia Passo-a-Passo: Gerenciando Conteúdo

O painel é dividido em **Abas (Tabs)**. Cada aba representa uma categoria de conteúdo do site.

### 2.1 Adicionando um Novo Item
1. Selecione a aba desejada (ex: "Renda Fixa").
2. Clique no botão verde **"+ Novo Item"** no canto superior direito.
3. Uma janela (modal) se abrirá.
4. Preencha os campos obrigatórios.
5. Clique em **"Salvar"** (botão azul).
6. Uma mensagem de sucesso aparecerá e o item surgirá na lista imediatamente.

### 2.2 Editando um Item Existente
1. Localize o item na lista da tabela.
2. Clique no **ícone de Lápis (✏️)** na coluna "Ações" (lado direito).
3. Altere as informações desejadas na janela que abrir.
4. Clique em **"Salvar"**.

### 2.3 Excluindo um Item
1. Localize o item na lista.
2. Clique no **ícone de Lixeira (🗑️)** na coluna "Ações".
3. Confirme a exclusão na mensagem de alerta do navegador.
4. **Cuidado:** Esta ação não pode ser desfeita.

---

## 📑 3. Detalhes das Seções e Campos

Abaixo, explicamos o que cada campo significa em cada seção do painel.

### ⚡ Acelerador & Oportunidades
Gerencia o conteúdo da página "Acelerador" e os destaques de Trade.

- **Título:** Nome curto e chamativo da oportunidade (ex: "Compra de VALE3").
- **Tipo:** Onde esse item vai aparecer?
  - *Oportunidade do Momento:* Destaque principal.
  - *Day Trade:* Operações rápidas intraday.
  - *Oportunidade do Dia/Semana:* Sugestões de swing trade.
- **Risco:** Nível de risco (Baixo/Médio/Alto).
- **Preço Entrada:** Valor sugerido para iniciar a operação.
- **Preço Alvo:** Objetivo de lucro.
- **Stop Loss:** Ponto de saída para limitar perdas.
- **Retorno Potencial:** Porcentagem esperada de ganho.
- **URL da Imagem:** Link direto para uma imagem/logo (opcional).

### 💰 Renda Fixa
Produtos conservadores como CDBs, Tesouro, LCI/LCA.

- **Nome:** Nome do produto (ex: "CDB Banco Master").
- **Rentabilidade:** Taxa de retorno (ex: "120% do CDI").
- **Prazo:** Tempo até o vencimento.
- **Valor Mínimo:** Quanto o cliente precisa para investir.

### 📈 Renda Variável
Ações e ativos de bolsa para longo prazo.

- **Ticker:** Código na bolsa (ex: "PETR4").
- **Nome:** Nome da empresa.
- **Preço:** Preço atual de referência.
- **Descrição:** Tese de investimento simplificada.

### 🏢 Fundos & Imobiliários
- **Fundos de Investimento:** Produtos geridos por terceiros.
- **Imobiliários (FIIs):** Fundos focados em imóveis.
  - *Campos específicos:* Localização (para imóveis físicos) e Rentabilidade (Dividend Yield).

### 🌍 Internacional
Investimentos fora do país (BDRs, Stocks).

- **País:** Origem do ativo (ex: "EUA").
- **Rentabilidade:** Retorno em Dólar ou moeda local.

### 💼 Carteiras Recomendadas
Conjuntos de ativos sugeridos para diferentes perfis.

- **Perfil de Risco:** Conservador, Moderado, Arrojado ou Agressivo.
- **Composição:** Lista de ativos (pode ser texto livre).
- **Link do Relatório:** URL para um PDF ou página externa com a análise completa.

---

## 🗄️ 4. Estrutura do Banco de Dados (Supabase)

Para a equipe técnica, aqui está como os dados são organizados no Supabase. Todas as tabelas estão no schema `public`.

| Nome da Tabela | Finalidade | Campos Principais |
| :--- | :--- | :--- |
| **`opportunities`** | Dados do Acelerador/Trade | `title`, `type`, `entry_price`, `stop_loss`, `target_price` |
| **`fixed_income`** | Produtos de Renda Fixa | `name`, `profitability`, `min_amount`, `term` |
| **`variable_income`** | Ações / Stocks | `ticker`, `name`, `price` |
| **`funds`** | Fundos de Investimento | `name`, `profitability`, `min_amount` |
| **`real_estate`** | FIIs e Imóveis | `name`, `location`, `value` |
| **`international`** | Ativos Offshore | `name`, `country`, `profitability` |
| **`portfolios`** | Carteiras Recomendadas | `name`, `risk_profile`, `composition` |

> **Nota de Segurança:** Todas as tabelas possuem políticas de segurança (RLS). Apenas usuários autenticados com permissão podem escrever/editar dados. O público (usuários logados no app) tem permissão apenas de leitura.

---

## 🔄 5. Fluxo de Dados: Admin -> Site

1. **Entrada:** Você preenche o formulário no Painel Admin e clica em Salvar.
2. **Armazenamento:** O sistema envia os dados para o Supabase (Banco de Dados na Nuvem).
3. **Leitura:** Quando um cliente acessa a página "Investimentos" ou "Acelerador", o site consulta o Supabase.
4. **Exibição:** O site baixa a lista atualizada e mostra os cards na tela do usuário.
   
*Isso significa que as atualizações são em tempo real. Assim que você salvar, o próximo cliente que atualizar a página verá a mudança.*

---

## ❓ 6. Solução de Problemas (Troubleshooting)

**Problema: "Erro ao salvar" ou "Permissão negada"**
- **Causa provável:** Sua sessão de login expirou ou você não tem permissão de administrador.
- **Solução:** Tente fazer logout e login novamente. Se persistir, contate o desenvolvedor para verificar as permissões RLS no Supabase.

**Problema: A imagem não carrega**
- **Causa provável:** O link da imagem (URL) está quebrado ou não é um link direto.
- **Solução:** Certifique-se de que o link termina em `.jpg`, `.png` ou similar. Teste o link em uma nova aba do navegador.

**Problema: Criei um item mas ele não aparece na lista**
- **Causa provável:** Filtro de cache ou erro de conexão.
- **Solução:** Recarregue a página do navegador (F5). Verifique se você recebeu a mensagem verde de "Sucesso" ao criar.

---

*Documentação gerada em 22/12/2025 para BKZ Capital Hub.*