# Nottiva — Tarefa 14: App Shell e navegação

> **Revisão T30 — 04/12/2026:** Free inicia lista; quadro Kanban PRO; estados e ações básicas ambos. Layout desejado dormente após downgrade. [Fonte vigente](../../product/30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

Data local 03/12/2026. Entrega de referência técnica, não integração funcional. As 14 decisões aprovadas: sidebar recolhível/rail, cabeçalho compacto, início tarefas com view salva, Hoje/Tarefas/Notas/Calendário/Todas, Criar tarefa/nota/projeto, seções fixados/projetos, pesquisa global, painel lateral expansível, Android bottom nav + menu, PRO discreto, preferências por dispositivo, indicadores úteis, atalhos opcionais, integração incremental. Nenhuma alteração src/, dependências, deploy ou cobrança.
- architecture.md: estrutura Angular, componentes, responsividade e integração legado.
- navigation-and-search.md: rotas, deep links, pesquisa e atalhos.
- persistence.md: preferências, painel/drafts e acessibilidade.
- shell-policy.mjs: modelo puro de referência.
- prototype.html: protótipo navegável com dados fictícios, reutiliza CSS T11/T13; serve por HTTP local a partir da raiz do repo (python -m http.server 8000; /docs/design/14-app-shell/prototype.html). Não abrir file:// (módulos ES). Temas liberados para teste, não política PRO real; só preferências de demonstração em localStorage; tarefas/notas em memória, sem rede/API ou login.
- checks.mjs e evidence.md: checks isolados e plano visual/integração.
Decisões complementares: rotas /app/* propostas com compatibilidade de URLs legadas; login padrão tarefas e última seção recuperável explicitamente (não redirecionar para área sensível/obsoleta); tela móvel lista sem sobrescrever opção desktop; pesquisa inicial de títulos apenas, local, sem enviar texto de busca a terceiros; Ctrl/Cmd+K opcional; detalhe não modal desktop, modal/tablet e tela cheia mobile. Revisar antes de implementar. T15 define projetos/pastas e fixados; T16 board; T17 CRUD/pesquisa; T20/21 notas; T26 Android; T31 release.

## Core e orientação contextual
Ver ../29-onboarding/product-experience.md. Capturar→Conectar→Executar→Concluir; CTA inicial criação de atividade; dicas progressivas dispensáveis. Preservar deep links e usuários existentes. Tiles/cards são projeções de UI, não entidades novas por padrão.
