# M02 — Banco canônico e migração reversível, sem perda de legado.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M01. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m02-data-migration` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../09-data-architecture/README.md
- ../09-data-architecture/schema.sql
- ../09-data-architecture/migration-and-recovery.md
- ../../design/23-legacy-attachments/migration.md
- ../31-quality/blockers-and-security.md

## Escopo
Inventariar schemas com fixtures anônimas e export autorizado quando existir; IDs estáveis, project nullable, canonical todo/in_progress/in_review/done, QA mapping sem perder desconhecidos, preservar imagens raw e hashes, COW owner-scoped, quotas T30, revisions/log/idempotency/tombstones, índices; eliminar DDL em request; expand/contract e backup independente; testar D1 batch e falha concorrente.

## Aceitação
A01/A02/A05: SQLite + D1 isolado migram variantes/contagens/hash/restore; zero truncamento, erro 4xx/5xx não falso 2xx, atomicidade, ownership e quota; preservar campos legados/quarentena; rollback ensaiado. Não marcar P0 resolvido só com fixture.

## Proibições
Não aplicar migrations em produção, não DROP fonte, não ativar R2 nem expurgar anexos.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. Medir bytes físicos e lógicos, legado, índices, lixeira, recibos, reservas concorrentes e grandfathering; teto textual PRO 10MiB sujeito à capacidade; sem novos binários. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Quota textual candidata 2MiB/assinante, reserva global antes de venda, legado preservado, nenhuma exclusão automática; D1 atual, port de persistência estreita para futura migração autorizada.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Auditar legado e T09 protótipo, substituir regras Free/PRO antigas somente em migração nova autorizada; 2MiB candidato e reserva; FK owner+id, preservar bytes e rollback; tiles projeções, não tabela padrão. Sem execução nesta revisão.
