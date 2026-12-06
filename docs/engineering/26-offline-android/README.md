# Nottiva — Tarefa 26: Android, offline e sincronização

> Planejamento vigente: consultar docs/engineering/32-release/strategy-authority.md. Especificações comerciais anteriores são históricas; não implementar divisão de planos ou preços antigos. Nenhuma autorização de publicação.

> **Revisão T30 — 04/12/2026:** Cache entitlement aplica política T30, lista/Claro Free, preserva dados e revalida versão. [Fonte vigente](../../product/30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

04/12/2026. 15 decisões aprovadas: Angular/Capacitor bundle local, APK/AAB, IndexedDB/SQLite, Clerk oficial, save explícito, outbox durável, cursor/revisão/idempotência, conflitos preservados, estados reais, entitlement cache limitado, isolamento/logout, primeiro login online, recursos nativos, migrações, homologação.
Relidos package.json, angular.json, Clerk service, FREE_TIER.md, T08 sync-and-flows, T09 consistency-and-capacity, T10 security-architecture. Fundação técnica: sem alterar src, instalar SDK, criar android, publicar ou modificar main.
Complementos candidatos: Capacitor 8 primeiro, avaliar 9; minSdk efetivo 26 candidato; lease offline de acesso 7 dias e PRO 24h (T27 valida), log/receipt 90 dias T09; throttle foco 60s; 3 retries, 50 eventos/página, 10 páginas/ciclo, 500 ops ou 20MiB outbox como limite candidato com export/retenção draft. Não prometer sincronização instantânea/app fechado nem durabilidade contra perda do dispositivo. Sem alteração quotas comerciais.
Reproduzir node docs/engineering/26-offline-android/checks.mjs e python docs/engineering/26-offline-android/test_local.py. Servir raiz HTTP para prototype.html (sem rede real).
## Zero Cost First — 06/12/2026
Sync incremental, reserva de capacidade, filas e recuperação; sem novos anexos; preserve legado. Tradução local opcional, sem inferência remota. Ver [decisões](../../product/30-growth/zero-cost-first.md).
