# M08 — Android nativo híbrido e adaptadores offline homologados.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M03, M04, M06, M07. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m08-android-platform` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../26-offline-android/README.md
- ../26-offline-android/local-storage-and-security.md
- ../../design/22-calendar/notifications.md
- android-and-web.md

## Escopo
PoC Capacitor 8 compatível target36, validar release current e plugins (9 alternativa), local bundle webDir correto, sem server.url; SQLite adapter, Clerk browser seguro/callback, Keystore, native notifications/ML Kit/share/export, migration preserves outbox. applicationId definitivo após owner/marca; build debug APK e AAB staging assinado só com secret owner. 64-bit/16KB e SDK conforme store.

## Aceitação
Emulador + aparelho físico, instalação/upgrade, offline/restart/logout/conflict/auth/keyboard/TalkBack, no secret logs, debug vs release separados, versionCode monotônico, hash artifacts; test APK e bundletool/AAB. Sem publicar.

## Proibições
Não gerar release key para usuário, subir secrets, criar pacote definitivo sem confirmação ou utilizar URL remota como app.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.


## Complemento obrigatório de planejamento Google Play (05/12/2026)
Consulte [dossiê Google Play](../google-play-readiness.md); gerar ícones adaptive/legacy e splash nativo oficial, APK/AAB e testes reais, sem EAS obrigatório.

## Zero Cost First — 06/12/2026 (prevalece sobre escopo anterior)
Ler docs/product/30-growth/zero-cost-first.md e zero-cost-policy.json. ML Kit somente local homologado, offline e store assets; sem upload novo de imagens; preservar screenshots promocionais. Não iniciar módulo sem autorização.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Continuidade Web/Android com uma conta e entitlement, recuperação offline; assets Google Play preservados; beta 15–20; tradução local quando homologada.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Material/Android edge-to-edge/insets, IME, back, 48dp, TalkBack, reduced motion, real device; HIG referência, sem iOS novo. Sem execução nesta revisão.
