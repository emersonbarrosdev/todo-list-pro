# M04 — Fundação visual, navegação e idiomas no runtime.

Você é um agente de desenvolvimento da Nottiva. Trabalhe em emersonbarrosdev/nottiva. Leia AGENTS.md, docs/engineering/32-release/strategy-authority.md, docs/product/30-growth/market-policy.json, docs/design/29-onboarding/product-experience.md e docs/design/29-onboarding/architecture-review.md. Contratos comerciais anteriores são históricos. Leia FREE_TIER.md, backlog, gates, fontes, código e testes reais. Nenhuma execução sem autorização específica.

## Pré-condições e branch
Dependências: M01, M03. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m04-shell-design-i18n` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../../design/11-design-system/README.md
- ../../design/12-internationalization/README.md
- ../../design/13-appearance/README.md
- ../../design/14-app-shell/README.md
- ../../product/30-growth/commercial-policy.md

## Escopo
Aplicar tokens SCSS, Inter/mono com licença, sidebar/rail/bottom nav, rotas lazy/guard/deep link, skeleton real e empty/error; locale PT-BR EN ES, catálogos por domínio e Intl, temas previstos na assinatura única, preferência de sistema, acessibilidade, lista e Kanban. Manter URL legada compatível.

## Aceitação
TestBed+Playwright keyboard/focus/draft guard/deep links, 320px–desktop, matriz completa tema x idioma, expiração e preview sem bypass, locale civil date, contraste e reduced motion; sem duplicar preço ou entitlement.

## Proibições
Não reescrever tudo de uma vez, não restringir temas previstos por plano extinto, não bloquear recursos assistivos.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Captura rápida, caixa de entrada e navegação simples DEV/QA/TI; manter identidade oficial, PT/EN/ES e acessibilidade; sem divisão de planos no lançamento futuro.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Nottiva Originals SVG UI/stickers/motion, duas direções candidatas, preservar marca, Apple HIG referência, Material/Android/WCAG, design calls e review; zero scroll normal onboarding com fallback acessível. Sem execução nesta revisão.
