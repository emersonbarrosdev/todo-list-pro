# Plano de implementação e qualidade
## Sequência de dependências (mantém roadmap de 32 tarefas)
1. Baseline executável e PoCs: antes de instalar/reorganizar, executar clone, npm ci, build, unit, E2E, npm audit com Node real suportado (24 LTS >=24.15 conforme lock atual), fixar Wrangler e remover shim só após validação. Não alterar dependências indiscriminadamente. T07 DNS/Node bloquearam execução; nenhum teste completo aprovado. CI planejado sem deploy, branch de evolução apenas; não acionar runner pago sem autorização. 
2. T09: inventário read-only autorizado do schema real, canonical schema, índices, migração/rollback, fixtures legadas, quotas/retention/sync atomicidade. A01,A02,A05,A09,A10,A11.
3. T10: identidade/auth/claims, mock isolado, validação runtime, CSP, LGPD, segredo, log, privacidade. A06,A07,A08,A13,A17. 
4. T11–13: design system, i18n, temas; A18. Refatorar gradualmente shell, rotas e componentes; manter URL e comportamento Web estável.
5. T14–23: workspace, projetos, tasks/QA, board/list, delete/undo, notas, vínculos, calendar, busca. A03,A04,A09,A10,A12,A13,A18,A19. Não liberar funcionalidades dependentes antes dos P0 correspondentes.
6. T24–27: tradução, assistente, sync/mobile e pagamentos conforme aprovação e PoCs; A11. T28–32: funil/landing, Android, testes integrados, release; validar sequência oficial ao entrar em cada tarefa. A14–16,A20 resolvidos durante fundação e CI, não só no fim. Sem merge automático. 
Cada commit pequeno, reversível, ligado a tarefa/achado. Não publicar hotfix main sem autorização separada. Se P0 atual afetar usuários em produção, comunicar e propor hotfix isolado. Documentar migrações e ADRs. Release exige revisão, testes e aceite do proprietário.

## Provas de conceito obrigatórias
- PoC-01 runtime/build: Node suportado real, instalação lockfile, build Angular prod, unit/E2E, npm audit, Wrangler pin; medir bundle e corrigir scripts/seletores. Sem produção.
- PoC-02 Android: build local assets com Capacitor, APK debug instalado em aparelho/emulador, abrir offline, lifecycle/back/keyboard, rota interna, HTTPS API de teste, login/logout e mesma identidade Clerk Web/Android usando SDK oficial nativo/hosted via browser (callback permitido), sessão renovada, revogação e troca de conta. Se falhar, ajustar adapter/fluxo ou reavaliar ADR-004; não escolher outro framework sem evidência.
- PoC-03 SQLite/IndexedDB: licença e manutenção do plugin, transações, fila persistente, 512 KiB/5000 linhas, kill/restart, storage cheio, evicção Web, logout e schema local migration; preservar Unicode. Testar em aparelho intermediário. Candidatos somente após revisão (IndexedDB nativa ou wrapper leve, SQLite plugin ou bridge Kotlin).
- PoC-04 D1: fixture migrations 0001/0002 e variantes reais anonimizadas quando autorizadas; schema canônico, batch transacional, revisão concorrente, quota e idempotência em mesma unidade, rollback de falha, pull sem lacuna e retenção. Medir rows_read/written, tamanho e CPU. D1 local não prova comportamento cloud sob carga; staging isolado após aprovação.
- PoC-05 editor: texto puro/código virtualizado candidato CodeMirror, editor rico simples, 1/500/3000/5000 linhas, teto bytes, seleção e cópia, paste, undo, sanitização. Sem converter ou executar código. T20.
- PoC-06 fornecedores: ML Kit, Translator API, Workers AI/Groq, Stripe/Play sandbox, consentimento/licença/limites e entitlement, sem cobrança real. T24/25/27.
PoCs não executadas nesta entrega; decisões condicionadas a resultados. Se ambiente continuar sem rede, executar em ambiente autorizado e registrar logs; não simular sucesso.

## Testes e CI planejados
Unit: regras status/QA opcional, line/byte counting, revisão, quota, data civil, reducer save, merge manual, outbox e retry; fixtures Unicode/CRLF. Contrato: schema request/response OpenAPI, gerador DTO e compat legado, desconhecidos rejeitados conforme schema, códigos de erro. Integração: D1 real local via Wrangler/Miniflare conforme versão, migrations e constraints, auth JWT de fixture assinado, isolamento A/B, projeto/nota ownership, quotas concorrentes, replay mesma operationId, mesma id com payload diferente, commit sem ack, update 0 rows não cria evento, rollback, snapshot/pull. E2E Web Playwright: visitante->conta, tarefa+nota, board, fechar/descartar, save falho, dois browsers, offline/reconexão, conflito/delete/downgrade/export, PT/EN/ES e temas, mobile viewport. Android: APK real, smoke, auth/deep link, processo morto/restart, SQLite, rede, troca de conta, teclado, ML Kit, Play Billing sandbox, atualização de versão com dados; emulador + aparelho real. Acessibilidade: teclado, foco, labels, contraste, movimento reduzido, leitores de tela, WCAG 2.2 AA como objetivo. Segurança: SCA (npm audit/OSV), secrets scan, autorização por recurso, XSS, limites payload, logs sem conteúdo, isolamento de mock, threat model e revisão T10; nunca scanner em produção sem autorização.
CI proposta: push/PR branch evolução, permissions contents:read, pin actions confiáveis, Node real, npm ci, lint/typecheck (config a criar), build, unit, integração D1 local, contrato, E2E Chromium, relatório/artefato de teste sem PII, SCA com política de severidade; cache dependências sem secrets; não deploy, não publish APK/AAB, não migração remota. Android build/test job separado e habilitado após PoC, sem assinatura de produção em PR. Não foi criado workflow executável nesta tarefa porque baseline, toolchain e estrutura ainda precisam validação. Pipeline é especificação, não resultado.

## NFRs e gates (metas candidatas)
| Área | Critério |
|---|---|
| Integridade | zero perda silenciosa de dados, falso sucesso ou duplicação em testes críticos |
| Segurança | nenhum P0 aberto, autorização server-side, fail-closed e nenhuma credencial em bundle |
| Notas | p95 abrir editável <=2 s, resposta digitação <=100 ms, 3000 linhas típicas PRO e teste 5000/512 KiB; condições e dispositivo registrados |
| Sync | p95 <=5 s após persistência em cenário online ativo e trigger definido; sem promessa background instantânea; fila preservada offline |
| Free Tier | medir CPU, req/DAU, rows_read/written, storage e picos; alertar 60%, planejar 80%, preservar operações essenciais 90% conforme T06 |
| UX | 80% compreensão/primeira nota vinculada sem ajuda, mediana <=2 min em piloto 10–20 (T02); metas não resultados |
| Qualidade | build e suites críticas verdes, integração SQL, regressão Web, Android real, SCA triada, rollback/restauração testada |
| Release | contrato compatível, dados preservados, política/termos, pagamentos sandbox, sem cobrança indevida, APK/AAB assinados somente após autorização, merge main depois de aprovação |
Sem cobertura arbitrária como substituto de cenário crítico. Propor cobertura de regras puras 80% branches como indicador inicial somente após medir baseline; revisar quando não útil. Nenhum resultado de benchmark, build ou APK nesta tarefa. 
