# M12 — Homologar todos os fluxos e preparar release reproduzível.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M07, M08, M09, M10, M11. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m12-release-homologation` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../31-quality/README.md
- ../31-quality/release-status.json
- android-and-web.md
- launch-checklist.md

## Escopo
Reexecutar suite/coverage/runtime/E2E isolamento/D1 backup/restore/real devices/billing sandbox/a11y/perf/legal; confirmar 9 P0 e P1 exigidos no lançamento, Data Safety/ASO, app package/keys/versions, staging rollback e capacity, build Web + APK + AAB signed owner, evidence hashes, open PR review only. Configure required branch checks com autorização e verificar enforcement.

## Aceitação
22 gates com evidência real e revisão owner; CI verde do SHA exato, 80% domain, no loss, no high exploitable/SCA block, Android requirements and QA, no ads initially. Release candidate only; merge/deploy/publicação somente nova aprovação explícita.

## Proibições
Não marcar gate por teste simulado, não publicar protótipo, não liberar venda, não fazer merge main ou gastos.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.


## Complemento obrigatório de planejamento Google Play (05/12/2026)
Consulte [dossiê Google Play](../google-play-readiness.md); entregar ficha completa, capturas reais, declarações Data safety/IARC, links de exclusão/privacidade e homologação do dono; revalidar regras da loja.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. Comprovar custo/capacidade, stress/quotas, ausência de integração IA/tradução remota e novos anexos, catálogo, privacidade e Google Play; todos os gates obrigatórios. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Validar oferta, entitlement e acesso pós-expiração, capacidade/carga, UX, preço, 15–20 beta, até50 pagantes condicionados, políticas Play, zero custos recorrentes não autorizados. Manter 22 gates e aprovação independente. Nenhuma publicação.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Testes de autoria/legibilidade/a11y, viewport e no scroll normal, movimento reduzido, compra/restore, milestones duráveis, email idempotente, arquitetura, capacidade e políticas Play vigentes; não liberar gates sem evidência. Sem execução nesta revisão.
