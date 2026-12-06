# M09 — Assinatura Web/Android verificável e direitos seguros.

Você é um agente de desenvolvimento da Nottiva. Trabalhe em emersonbarrosdev/nottiva. Leia AGENTS.md, docs/engineering/32-release/strategy-authority.md, docs/product/30-growth/market-policy.json, docs/design/29-onboarding/product-experience.md e docs/design/29-onboarding/architecture-review.md. Contratos comerciais anteriores são históricos. Leia FREE_TIER.md, backlog, gates, fontes, código e testes reais. Nenhuma execução sem autorização específica.

## Pré-condições e branch
Dependências: M02, M03, M08. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m09-billing-entitlement` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../27-billing/README.md
- ../27-billing/entitlement-and-economics.md
- ../../product/30-growth/commercial-policy.md
- ../31-quality/commercial-integration.md
- ../../../packages/domain/commercial-policy.mjs

## Escopo
Adapter trusted plan+policy version, backend quotas e gates, Web Stripe candidato/Google Pay se compatível, Play Billing >=8 compatível, server verification/ack/webhook idempotente+fence, reconcile lifecycle/refund/revoke/restore, duplicate prevention, lease offline candidato sujeito a homologação, provider-local price, offer validation; sandbox only until approval.

## Aceitação
R$ 5,99 nas três primeiras mensalidades elegíveis e R$ 9,98 depois, transparência no checkout/Android, expiração preserva leitura/exportação, no client grant, fake/replayed/out-of-order/wrong owner webhook denied; actual sandbox and capacity/fiscal/provider requirements. Disable sales if RTDN/PubSub costs unapproved.

## Proibições
Não cobrar, ativar live, criar paid Pub/Sub, alterar preço aprovado, direcionar compra Android indevidamente ou revelar tokens.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.


## Complemento obrigatório de planejamento Google Play (05/12/2026)
Consulte [dossiê Google Play](../google-play-readiness.md); validar produto, base plans, ciclo completo de assinaturas e sandbox; não ativar cobrança.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. Reservar capacidade antes de vender; preço mensal vigente no planejamento market-policy.json; sem cobrança real. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Assinatura mensal única R$ 5,99 nas três primeiras mensalidades, depois R$ 9,98; sem assinatura anual ou trial cloud; validar preço posterior, recorrência, promoção única, cancelamento, reembolso, restore, direitos de exportação, impedir duplicidade e reservar capacidade antes de vender. Até50 clientes após homologação. Retenção pendente, sem descarte. Sandbox/RTDN/custo antes de venda. Não ativar pagamentos.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Tela compra confirmada autoral só após server entitlement verificado, pending/failure/restore distintos, idempotência, CTA criar primeira atividade, evento de boas-vindas mínimo; sem cobrança/email real. Sem execução nesta revisão.
