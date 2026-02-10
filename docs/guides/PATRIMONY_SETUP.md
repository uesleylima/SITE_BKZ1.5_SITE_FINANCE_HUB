# Guia do Módulo de Patrimônio

## Visão Geral
O módulo de Patrimônio permite aos usuários cadastrar ativos físicos (imóveis, veículos) que não são rastreados automaticamente pelo sistema bancário.

## Funcionalidades
1. **Cadastro Manual:** Usuário insere Nome, Tipo e Valor Estimado.
2. **Cálculo Total:** Soma automática do Portfólio Financeiro (automático) + Ativos Manuais.
3. **Histórico:** Snapshots manuais ou automáticos permitem gerar gráficos de evolução.

## Estrutura de Dados
- `patrimonio_manual_assets`: Armazena os itens individuais.
- `patrimonio_snapshots`: Armazena o histórico consolidado por data.

## Como Usar
1. Acesse a aba **Investimentos**.
2. Clique na sub-aba **PATRIMÔNIO**.
3. Use o botão **Adicionar Ativo** para incluir bens.
4. Use o botão **Atualizar Snapshot** periodicamente para salvar o valor atual no histórico e gerar pontos no gráfico.