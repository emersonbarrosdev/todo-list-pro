# M01 — Contratos compartilhados e autenticação fail closed.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M00. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m01-contracts-auth` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../08-system-design/README.md
- ../08-system-design/openapi.json
- ../10-security-and-privacy/README.md
- ../31-quality/blockers-and-security.md
- ../../../packages/domain/commercial-policy.mjs

## Escopo
Separar domínio/DTOs/adaptadores sem big bang; versão API, runtime schema, stable error codes; Clerk OTP/Google oficial, sub do token verificado, issuer exato/azp/aud se aplicável, assinatura/kid/rotação/exp/nbf, mock só DI teste; impedir dados cruzados e mass assignment, reauth sensível; mapear API legada sem quebrar clientes.

## Aceitação
A06/A07/A08: testes token válido, assinatura inválida, expiração, issuer/azp incorretos, revogação conforme limite, mock em release, cross-owner, payload e erros sanitizados, rate limits; OpenAPI/DTO contract tests e tenant de teste. Sem confiar em flags do cliente.

## Proibições
Não criar conta real, senha própria, JWT improvisado, bypass de auth ou log de tokens.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. Contratos de quota/capacidade e admissão fail closed; planejar atualização coordenada da política compartilhada preservando baseline T30. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Definir versionamento e entitlement servidor para demo local, beta, assinatura ativa/cancelada até fim pago, expirada leitura/exportação, desconhecida fail closed para crescimento; preservar identidade Clerk. Nenhuma implementação agora.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Revisar architecture-review.md: Clerk identidade/sessões; sem duplicar auth/token, entitlement separado, owner server authoritative. Sem execução nesta revisão.
