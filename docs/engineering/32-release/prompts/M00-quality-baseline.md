# M00 — Estabilizar toolchain e CI antes de mudar produto.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: nenhuma. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m00-quality-baseline` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../07-codebase-audit.md
- ../31-quality/evidence.md
- ../31-quality/ci-and-environments.md
- ../../../FREE_TIER.md

## Escopo
Reproduzir CI em Node real compatível com lock; eliminar node-version-shim sem mascarar versões; mapear npm audit high por caminho de dependência e ambiente; atualizar versões/lock somente com compatibilidade, licença e regressão; resolver HTML drift se ainda existir; configurar coverage matching Vitest; isolar E2E de auth/API real.

## Aceitação
CI reference + npm ci + build + unit + audit sem bloqueadores; 80% nas regras de negócio novas com branches/functions/lines/statements e matriz crítica, relatório SCA/NOTICE; testes E2E sintéticos sem rede de produção; registrar baseline inicial 1,89 MB / 585,05 kB e não alegar CWV. P0 de outros módulos continuam pendentes.

## Proibições
Não usar npm audit fix --force, não baixar limiar para passar, não trocar stack, não disparar e-mails reais nem habilitar produção.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.
