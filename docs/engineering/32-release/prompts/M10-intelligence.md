# M10 — Tradução e assistente PRO com privacidade e custo controlado.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M06, M08, M09. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m10-intelligence` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../../design/24-translation/README.md
- ../../design/25-assistant/README.md
- ../10-security-and-privacy/ai-safety.md
- ../../product/06-financial-feasibility-and-infrastructure.md

## Escopo
Local ML Kit/Translator API capability detection, preview/selection and preserve code; deterministic local rules, SQL owner-scoped retrieval, structured suggestions no destructive tools; remote providers default off pending license/privacy/quota/cost homologation, atomic reservation, no paid fallback; apply draft explicit save.

## Aceitação
Test quality PT/EN/ES, unavailable/denied/offline, malformed/hostile input, prompt injection, cross-account, no external before confirmation, budget race and overspend prevented, preserve original. No public promises before gates.

## Proibições
Não enviar conteúdo real para Gemini Free ou provedor incompatível, embeddings/MCP/fine-tuning sem aprovação, nenhum fallback pago.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. IA generativa remota integralmente adiada; não implementar provider, reservas remotas, LLM/RAG, fallback ou API. Somente tradução local compatível, regras e templates PRO, draft explícito; sem rede para inferência. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Regras locais e tradução local homologada, disponíveis ao assinante, sem tier PRO nem IA/tradução remota; preservar conteúdo e custos.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Notti e orientações determinísticas, ajuda no contexto, nenhum LLM remoto. Sem execução nesta revisão.
