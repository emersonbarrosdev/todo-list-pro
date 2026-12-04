# Evidências T28
62 verificações JS isoladas (regras, catálogo, HTML) aprovadas.
- PASS price
- PASS pt-BR parity
- PASS pt-BR one H1
- PASS pt-BR lang
- PASS pt-BR noindex
- PASS pt-BR meta
- PASS pt-BR four lanes
- PASS pt-BR FAQ
- PASS pt-BR no remote scripts
- PASS pt-BR no checkout
- PASS pt-BR language links
- PASS pt-BR anchors resolve
- PASS pt-BR no signup
- PASS pt-BR no unverified AI claims
- PASS en parity
- PASS en one H1
- PASS en lang
- PASS en noindex
- PASS en meta
- PASS en four lanes
- PASS en FAQ
- PASS en no remote scripts
- PASS en no checkout
- PASS en language links
- PASS en anchors resolve
- PASS en no signup
- PASS en no unverified AI claims
- PASS es parity
- PASS es one H1
- PASS es lang
- PASS es noindex
- PASS es meta
- PASS es four lanes
- PASS es FAQ
- PASS es no remote scripts
- PASS es no checkout
- PASS es language links
- PASS es anchors resolve
- PASS es no signup
- PASS es no unverified AI claims
- PASS seed states
- PASS advance immutable
- PASS done terminal
- PASS unknown task
- PASS linked copy
- PASS duplicate link denied
- PASS copy independent
- PASS no note no save
- PASS oversize denied
- PASS bounded demo
- PASS reset seed
- PASS escape markup
- PASS publish verified only
- PASS sales gates
- PASS sales disabled without billing
- PASS no empty feature sale
- PASS no unverified feature sale
- PASS consent required
- PASS allowlist
- PASS text rejected
- PASS unknown event rejected
- PASS bad locale rejected
Primeira tentativa interrompida por TextEncoder indisponível após as regras; removida medição. HTML gerado do catálogo/renderer. checks.mjs inclui 3 comparações de arquivos adicionais no Node; verificar readback GitHub. Comparação de strings Intl depende de runtime/ICU, validar Node real. Sem browser/render visual, Lighthouse/CWV, indexação, acessibilidade assistiva, user tests, Angular/Clerk/Worker/D1, checkout ou analytics. Demo em memória, reset/reload descarta, não app real. Copy EN/ES human review pendente. Headline/rotas/budgets/métricas candidatos. Domínio/marca/legal/homologação pendentes. Sem src/serviço/custo/deploy/merge.

## Revisão T30 (04/12/2026)
62 verificações JS repetidas com preços e catálogos revisados. HTML regenerado nos três idiomas. Verificação visual/runtime continua pendente; manter histórico acima como T28, não resultado comercial vigente.

## T32
CI T31 run 47367168538 diagnosticou texto inglês 'planned and sync' versus 'planned export and sync'. Causa: verificação isolada anterior removia globalmente a palavra export, inclusive de strings. T32 usa remoção apenas de declaração de módulo ao início de linha, regenera HTML completo preservando texto e aplica hierarquia Web aprovada. 71 regras isoladas passaram, 3 páginas geradas; validação ESM/HTML na CI ainda necessária. Sem deploy ou checkout.
