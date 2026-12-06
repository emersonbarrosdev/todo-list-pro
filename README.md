# Nottiva — evolução do TODO PRO

> Planejamento vigente: consultar docs/engineering/32-release/strategy-authority.md. Especificações comerciais anteriores são históricas; não implementar divisão de planos ou preços antigos. Nenhuma autorização de publicação.

> T33.9 (branch de preparação, ainda sem integração): identidade interna Nottiva, pacote/projeto Angular `nottiva`, build `dist/nottiva/browser`, kit oficial v1. O repositório GitHub já é `emersonbarrosdev/nottiva`; Worker `todo-pro`, D1 `todo-pro-db`, instância Clerk e URL legada permanecem inalterados. Consulte [escopo e compatibilidade](docs/engineering/33-technical-identity/README.md). Não publicar nem executar migrações remotas sem autorização.

> **Status:** planejamento T01–T32 consolidado; o código executável atual ainda é o legado TODO PRO. Não é uma release Nottiva pronta. [Plano mestre](docs/engineering/32-release/README.md) · [Backlog e prompts](docs/engineering/32-release/backlog.md) · [Política comercial](docs/product/30-growth/commercial-policy.md) · [Gate de publicação](docs/engineering/31-quality/release-status.json). Abaixo, documentação histórica do runtime legado; não confundir autosave/mock/claims antigos com requisitos vigentes. Nenhum merge main ou publicação autorizado.

## Runtime legado — documentação histórica

> **TODO PRO** é uma aplicação web moderna, ultra-rápida e intuitiva para gerenciamento de tarefas de alta produtividade. Projetada para ser direta e focada no essencial — criar, descrever, organizar, priorizar, concluir e remover tarefas — com design escuro elegante e arquitetura 100% serverless gratuita no Edge.

---

## 🚀 Arquitetura & Tecnologias (100% Free Tier)

- **Frontend:** [Angular 22](https://angular.dev) (Standalone Components, Signals, Reactive Forms, SCSS Modular)
- **Autenticação:** [Clerk](https://clerk.com) Hobby ($0, até 50.000 MRU) com fluxo de código de verificação por e-mail de 6 dígitos sem senhas.
- **Backend Edge:** [Cloudflare Workers](https://workers.cloudflare.com) (Worker `todo-pro`) expondo API REST segura com validação de JWT Clerk.
- **Banco de Dados SQL:** [Cloudflare D1](https://developers.cloudflare.com/d1/) (`todo-pro-db`), SQLite serverless global de alta velocidade, sem cold-start e que **nunca é pausado por inatividade**.
- **Hospedagem Estática:** Cloudflare Static Assets servindo a aplicação Angular com compressão global e SPA routing.
- **Testes Unitários:** [Vitest](https://vitest.dev) + jsdom com cobertura de 40 testes unitários.
- **Testes End-to-End (E2E):** [Playwright](https://playwright.dev) automatizado.

---

## 📋 Funcionalidades Principais

1. **Gestão Ágil de Tarefas:**
   - Criação instantânea com UI otimista (reflete imediatamente e persiste no D1).
   - Conclusão rápida pelo checkbox com atualização automática de `status` e `completed_at`.
   - Remoção segura com opção de **Desfazer** (*Undo*) por 5 segundos.
2. **Painel Lateral de Detalhes:**
   - Título e descrição com formatação Markdown segura (sanitização contra XSS).
   - Toolbar rápida de Markdown (Negrito, Listas, Código).
   - Checklist interativo com adição, marcação e exclusão de itens.
   - Salvamento automático (*auto-save*) com debounce visual discreto.
3. **Propriedades & Metadados:**
   - Status: *A fazer*, *Em andamento*, *Concluída*.
   - Prioridade: *Baixa*, *Normal*, *Alta*.
   - Prazos com destaque visual para tarefas atrasadas (*overdue*).
   - Tags simples (limite de até 5 tags por tarefa).
4. **Modos de Trabalho Especializados:**
   - **Geral (*General*):** Experiência limpa e objetiva para o dia a dia.
   - **Desenvolvimento (*Developer*):** Tipo de item (*Feature, Bug, Refactor, Chore, Docs*), Projeto, Branch, Ambiente e link seguro para PR.
   - **QA & Testes (*QA*):** Tipo (*Teste, Bug, Regressão*), Severidade (*Baixa, Média, Alta, Crítica*), Ambiente testado, Passos para reproduzir, Resultados e evidências.
5. **Busca, Filtros e Ordenação:**
   - Pesquisa rápida por título, descrição e tags.
   - Filtros compactos por status, prioridade e modo de trabalho.
   - Ordenação por: *Mais recentes*, *Mais antigas*, *Prazo mais próximo* e *Prioridade*.
6. **Atalhos de Teclado:**
   - `N`: Focar no campo de nova tarefa (quando fora de inputs).
   - `Ctrl + K` / `Cmd + K`: Focar na barra de busca.
   - `Esc`: Fechar painel lateral de detalhes ou cancelar foco.

---

## 🛠️ Requisitos de Ambiente

- **Node.js:** 24.15.0 real (use `nvm install` e `nvm use` conforme `.nvmrc`; sem shim de versão)
- **NPM:** 10.x ou superior
- **Wrangler:** CLI local fixado em 4.171.0 no lockfile; `npm run preview` / `npm run deploy` (deploy apenas com autorização).

---

## 🏃 Como Rodar Localmente

```bash
# 1. Clonar repositório
git clone https://github.com/emersonbarrosdev/nottiva.git
cd nottiva

# 2. Selecionar Node real e instalar dependências
nvm install
nvm use
node --version
npm ci

# 3. Executar o servidor de desenvolvimento Angular
npm start
```

A aplicação abrirá em `http://localhost:4200/`.

---

## 🧪 Testes Automatizados

```bash
# Executar a suite de testes unitários com Vitest
npm test

# Medir cobertura V8 das regras de domínio compartilhadas (mínimo 80% por arquivo)
npm run test:coverage

# Preparar aviso Web e inventariar licenças após build de produção
npm run quality:prepare-web-notices
npm run quality:licenses

# Executar testes em modo watch
npm run test:watch

# Executar testes end-to-end com Playwright
npm run test:e2e
```

---

## 🔐 Configuração do Clerk

1. No dashboard do [Clerk](https://dashboard.clerk.com):
   - Ative a opção **Email verification code (OTP)** em **User & Authentication -> Email, Phone, Username**.
   - Copie sua **Publishable Key** (`pk_test_...` para dev ou `pk_live_...` para prod).
2. Configure a Publishable Key no arquivo `src/environments/environment.ts` ou via variável de ambiente.
3. No Cloudflare Worker (`todo-pro`), caso queira validar o secret token em modo restrito, adicione o segredo:
   ```bash
   npx wrangler secret put CLERK_SECRET_KEY
   ```

---

## 🗄️ Banco de Dados Cloudflare D1

O banco de dados oficial utilizado é o **`todo-pro-db`**.

Para aplicar a migração no D1:
```bash
# Aplicar localmente para testes:
npx wrangler d1 execute todo-pro-db --local --file=./migrations/0001_create_todo_pro_d1.sql

# Aplicar em produção no Cloudflare CLI:
npx wrangler d1 execute todo-pro-db --remote --file=./migrations/0001_create_todo_pro_d1.sql

# Ou via Painel Cloudflare (D1 > todo-pro-db > Console):
# Cole o script SQL de ./migrations/0001_create_todo_pro_d1.sql e clique em Execute.
```

Tabelas estruturadas:
- `profiles`: armazena `clerk_user_id`, `display_name`, `work_mode`.
- `tasks`: armazena tarefas isoladas por `user_id` com índices para busca otimizada.

---

## ☁️ Deploy no Cloudflare Worker (`todo-pro`)

A aplicação utiliza o modelo híbrido **Worker + Static Assets**:
- Rotas `/api/*`: executadas pelo Worker (`worker/index.ts`) com acesso ao D1.
- Demais rotas: entregues pelo Cloudflare Static Assets com Single Page Application routing.

Para compilar e publicar:
```bash
npm run deploy
```

Consulte [FREE_TIER.md](FREE_TIER.md) para detalhes de cotas gratuitas e boas práticas.

### Toolchain de testes e extração (M00)
O comando oficial de testes deste repositório é `npm test` (Vitest direto, incluindo Worker e domínio), não `ng test`. O target Karma legado foi removido para não indicar suporte a um runner ausente. Use `npm run test:watch` para modo contínuo. `ng extract-i18n` também não é suportado: a aplicação ainda não utiliza `@angular/localize` nem marcadores Angular i18n. O target legado foi removido; o catálogo e a ferramenta de extração serão definidos no módulo de internacionalização M04. A tentativa com o builder moderno confirmou a ausência de `@angular/localize` (CI 47442847529). Nenhuma atualização de stack ou dependência adicional para Karma.
