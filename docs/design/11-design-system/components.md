# Catálogo e contratos (especificação Angular)
Não implementar componente genérico gigantesco; tokens compartilhados e API de UI pequena. Standalone + Signals, inputs tipados, outputs intenção, sem chamada API direta em componente visual. Estado saving/sync vem do domínio, não timer fictício. 
| Componente | Variantes/estados | Regras |
|---|---|---|
| Button/IconButton | primary, secondary, ghost, danger; hover/focus/pressed/loading/disabled | nome acessível, loading preserva largura, prevenir double submit, foco visível |
| Input/Textarea/Select | default/focus/invalid/disabled/read-only | label permanente, hint/error associado, required claro, validação server refletida |
| Checkbox/Radio/Switch | checked/unchecked/indeterminate/disabled | sem depender de cor; native semantics |
| Sidebar/Nav | expanded/rail/drawer | texto e ícone, seleção aria-current para rotas reais, pins/projetos, contagem seletiva, foco e Escape no drawer real |
| Board/TaskCard | 4 estados + blocked independente | projeto opcional, título, prioridade, notas, prazo, ações; drag e botão avançar/mover, não usar drag como único caminho |
| List/Table | sorting/filter/empty | cabeçalhos semânticos, scroll interno quando indispensável, mobile lista de cards |
| NoteCard/Editor | rich/plain/code; draft/saving/local/pending/synced/conflict/error | título, contador linhas/bytes, editor lazy, original preservado, copiar/exportar, sem executar código |
| Tabs | active/disabled | teclado conforme APG, aria-selected/controls, foco visível |
| Badge/Tag | status/priority/blocked/PRO | texto e ícone, cor semântica, sem excesso |
| Skeleton | card/list/editor/section | dimensão próxima do conteúdo, aria-busy no container, sem animation obrigatória |
| EmptyState | first-use/no-results | distinguir ausência real de falha; ação contextual não confundir filtro com ausência total |
| ErrorState | inline/page | mensagem compreensível, retry real, preservar dados, request ID quando útil |
| Toast | success/info/warning/error | status polite, alert apenas urgente, fechar, sem mensagem falsa de salvo, erro persistente também inline |
| Dialog/Sheet | create/edit/confirm/conflict | foco inicial seguro, trap/return, Escape/back, draft guard, confirmação duas etapas exclusão definitiva |
| Tooltip/Popover/Menu | hover/focus/click | conteúdo acessível por teclado e toque, sem depender de hover, sem ação crítica só tooltip |
| Calendar | month/week/detail | data civil/fuso, acessibilidade teclado, Free básico e PRO avançado |
| PlanCard/Upgrade | Free/PRO mensal/anual | R$9,90 mês/R$74,90 ano, total e economia ~37%, oferta contextual dispensável |
| StorageMeter | normal/near-limit/exceeded | bytes/linhas e texto, não truncar, preservar export e draft |
| Privacy/Consent | terms version/contextual | sem pré-aceite, recusa recurso opcional, T10 |
## Estados transversais
Loading não equivale a vazio; no-error não equivale a sucesso persistido; online/offline e sync são independentes de draft. Ação destrutiva com verbo e objeto; segunda confirmação para exclusão definitiva conforme T09. Toast 4s no protótipo; produto informa mensagens essenciais até dispensar ou inline, sem depender de tempo curto. Desabilitado só quando necessário com explicação. Formatação e textos PT/EN/ES via i18n T12, não hardcode em componentes finais. 
## Reaproveitar base
src/styles.scss já tem vars, btn/input/badge/skeleton/toast e sheet; migrar por alias e componente, substituir cores fixas, skeleton shimmer opcional; task-details/tasks monolíticos dividir durante T17/20; header -> shell T14; toast existing -> feedback shared; onboarding/settings reaproveitar quando acessíveis. Não instalar dependências ou substituir src/ nesta tarefa.
