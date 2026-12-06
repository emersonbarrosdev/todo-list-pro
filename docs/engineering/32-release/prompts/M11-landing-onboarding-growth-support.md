# M11 — Landing, ativação, Notti e administração privados.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M04, M05, M06, M09. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m11-landing-onboarding-growth-support` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../../design/28-landing/README.md
- ../../design/29-onboarding/README.md
- ../../design/29-onboarding/support-bot.md
- ../../product/30-growth/README.md
- ../../product/30-growth/admin-and-support.md

## Escopo
SSG PT/EN/ES, demo sem cadastro, Web mensal equivalente em destaque e total anual explícito, sem trial, opt-in qualificação e import próprio, list empty, primeira tarefa/nota; Notti deterministic + human support, auth secure routes, ticket preview, RBAC admin MFA, aggregated first-party analytics, consent, delete account web+in-app, no ad SDK. ASO e SEO reais.

## Aceitação
Preço/comparativo/renovação compreendidos, no fake signup/metrics, no user content analytics, role isolation+MFA, no bot mutation, account rights free; 10–20 real users separately authorized, no social automation; launch claims only homologated. Gate 1000 seguidores + capacidade e orçamento.

## Proibições
Não inventar reviews, criar perfil ou enviar campanhas, bloquear suporte Free ou esconder preço.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. Notti FAQ determinístico gratuito, ticket texto mínimo, painel privado de capacidade; catálogo sem promessas de IA remota/anexos, beta controlado. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Workspace pessoal tecnologia BR; demo estática sintética sem conta/Clerk/D1/cartão/checkout; mensal599x3/998 transparente, sem anual/Free/PRO. Notti gratuito determinístico, entrevistas, beta15–20, usabilidade, retenção/preço, painel capacidade. Sem anúncios pagos.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Descoberta opcional até3 telas candidatas, demo local, pós-compra onboarding prático 3 passos, dismiss/resume, Notti, pós-venda e boas-vindas PT/EN/ES; Resend candidato não ativado, falha email não bloqueia acesso. Sem execução nesta revisão.
