# M03 — Salvamento real, fila offline, conflitos e lixeira.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M02. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m03-durable-sync` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../08-system-design/sync-and-flows.md
- ../26-offline-android/README.md
- ../26-offline-android/sync-policy.mjs
- ../../design/19-lifecycle/README.md
- ../31-quality/blockers-and-security.md

## Escopo
IndexedDB Web adapter account-scoped, commit local atômico + outbox e draft separado; REST sync bootstrap/cursor/push, UUID idempotente/hash/baseRevision, tombstones e resync; conflito preserva ambas versões, retry bounded/focus/reconnect/manual, sem polling; salvar/descartar/continuar, lixeira 30d e exclusão definitiva online confirmada; no hard delete direto; no false ack.

## Aceitação
A03/A04/A11: two browser contexts com falhas de disco/rede, reload e outbox durável, replay duplicado, corrida revision, cursor expirado, recuperação/restore e quota; nenhum autosave remoto nem dirty perdido, distinguir local/pending/ack/error/conflict. D1 real test/staging antes close.

## Proibições
Não usar last-write-wins, resetar store em migração, limpar fila no logout sem recuperação ou enviar drafts.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. Controlar picos, retries e quota global; sem polling, preservar outbox, rascunhos e recuperação. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Contexto conectado, rascunhos recuperáveis, status de confirmação real, outbox preservado após expiração, sem polling. Medir carga e concorrência.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Recibos duráveis, revisions, outbox/draft, conflitos, sync status verdadeiro; marcos de onboarding derivados de ações reais; sem polling. Sem execução nesta revisão.
