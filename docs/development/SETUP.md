
# Setup e Configuração do Projeto

## Scripts de Desenvolvimento

O arquivo `package.json` inclui scripts essenciais para garantir a qualidade e funcionamento do código.

### Scripts Disponíveis

- **`npm run dev`**: Inicia o servidor de desenvolvimento local.
- **`npm run build`**: Executa o processo de build para produção (incluindo geração de assets).
- **`npm run lint`**: Executa a verificação de linting (ESLint) em arquivos .js e .jsx.
- **`npm run lint:fix`**: Tenta corrigir automaticamente problemas de linting.
- **`npm run format`**: Verifica a formatação do código usando Prettier.
- **`npm run format:write`**: Reescreve os arquivos para atender aos padrões do Prettier.
- **`npm run clean`**: Limpa o diretório `dist/`.
- **`npm run preview`**: Visualiza o build de produção localmente.
- **`npm run check`**: **[NOVO]** Script consolidado que executa linting, verificação de formatação e build em sequência. Ideal para validação antes de commits/deploys.

## Como Validar o Projeto

Para garantir que o projeto está saudável, execute:

