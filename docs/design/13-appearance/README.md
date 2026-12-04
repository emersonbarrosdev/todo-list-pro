# Nottiva — Tarefa 13: temas e personalização

> **Revisão T30 — 04/12/2026:** Claro Free, Dark/Purple/Neo/StarPulse PRO. Sistema Free resolve Claro; preferência dormente. Fixtures antigas históricas. [Fonte vigente](../../product/30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

Data local 03/12/2026. Entrega de fundação técnica isolada, sem alteração em src/, package.json, runtime D1, deploy ou cobrança. As 12 decisões aprovadas são: seguir sistema (Claro/Escuro); dois temas Free e três PRO; prévia livre; aplicação/preview imediato e confirmação ao salvar; persistência local e sync após save; downgrade para último Free preservando PRO; densidade e acessibilidade gratuitas; sem editor arbitrário; bootstrap local; migração incremental; testes dos cinco temas. T11 é fonte canônica dos tokens e T12 das traduções.
- appearance.mjs: regras puras de referência, sem framework.
- appearance.css: tokens complementares de densidade, escala e movimento, importados após T11.
- bootstrap.js: exemplo de inicialização antecipada com hint local mínimo.
- prototype.html: laboratório interativo, servir a raiz do repo por HTTP local (ex. python -m http.server 8000, abrir /docs/design/13-appearance/prototype.html); não usar file:// para módulos ES. Sem login, API, persistência de conta ou pagamento. Prévia restrita a painel para temas PRO Free; no produto, preview completo no contexto de aparência.
- architecture.md: integração Angular, regras, persistência, migração.
- checks.mjs/evidence.md: testes isolados.
Escolhas adicionais propostas: escalas 100/110/125/150%; conservar tema PRO desejado dormente e reativá-lo se entitlement retornar e não houver nova escolha Free; validar vigência de entitlement e não aceitar plano como entrada confiável de UI. Bootstrap pré-auth usa fallback Free local, então reconciliação PRO pode causar uma única transição após confirmar conta; não prometer ausência total de flash em login/cold start. Nenhum novo tema, nenhuma alteração dos tokens cromáticos T11. Integração real condicionada a baseline T07/T08 e T14+.
