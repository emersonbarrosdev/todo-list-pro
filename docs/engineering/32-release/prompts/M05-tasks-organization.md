# M05 — Tarefas e organização completas, lista e Kanban.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M03, M04. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m05-tasks-organization` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../../design/15-organization/README.md
- ../../design/16-kanban/README.md
- ../../design/17-task-management/README.md
- ../../design/18-indicators/README.md
- ../../design/19-lifecycle/README.md

## Escopo
Projetos opcionais, uma pasta nível, pins/favoritos, lista e Kanban PRO, drag/Avançar/Mover, blocked separado com motivo, prioridades, tags/checklists, QA profissional, pesquisa local/indexada por resumo e filtros; arquivadas/lixeira/restauração, sem perder tarefas ao excluir pasta/projeto, ações lote com preview; limites 25/2000,2/50 etc via política.

## Aceitação
Testar última vaga concorrente, no-growth downgrade, move/reorder com filtros e teclado, relação owner, delete/restore e tarefas sem projeto; local durable save, no legacy attachment upload, busca sem request por tecla, P1 A09/A10/A12/A19 tratados nos módulos responsáveis.

## Proibições
Não criar projeto Geral artificial, não restaurar transferências antigas, não bloquear estados básicos no Free.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. Templates DEV/QA e regras locais explicáveis; evidência textual e links literais, sem anexos novos. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. P0 captura, contexto conectado, pesquisa, templates DEV/QA; P1 candidatos relatórios de bug/PR/daily/commit determinísticos. Validar valor e evitar duplicação. Nenhuma integração externa automática.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Core captura→conecta→executa→conclui; primeira atividade título mínimo, captura rápida, templates e contexto; não sobrecarregar novo usuário. Sem execução nesta revisão.
