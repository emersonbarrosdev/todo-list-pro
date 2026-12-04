# App Shell — arquitetura Angular
## Evidência da base existente
Branch anterior de8d683. src/app/app.routes.ts (28 linhas): root protegido TasksComponent, /auth guestGuard, /settings protegido, wildcard root. AppComponent (17 linhas) contém RouterOutlet e ToastComponent. HeaderComponent (659 linhas) tem busca desktop/mobile, seleção de projeto, menu usuário, outputs projectChanged/newProjectClicked/searchChanged/newTaskClicked; navega para /settings e /auth/login (rota atual declarada /auth, revisar logout). TasksComponent (1258 linhas): embute header, filtros locais, status legado e detalhes via selectedTask/isCreatingTask, usa TaskService/ProjectService; não chamar API por tecla. TaskDetailsComponent (2377 linhas): sheet/backdrop, save/delete/close outputs, requestClose e HostListener document:keydown; revisar duplicidade Escape e persistência T07; não assumir dirty guard correto. SettingsComponent (383 linhas): nome/projetos arquivados/logout; navega /auth. Código não alterado. 
## Arquitetura-alvo
```mermaid
flowchart TB
  R[App root: router + toast] --> P[Rotas públicas: auth/demo/legal]
  R --> S[App Shell autenticado]
  S --> N[Sidebar / BottomNav / Drawer]
  S --> H[Header / Create / Search]
  S --> W[Workspace RouterOutlet]
  S --> D[DetailHost]
  S --> F[ShellFacade: Signals]
  F --> L[Device layout repository]
  F --> A[Appearance / i18n / entitlements]
  H --> Q[SearchFacade]
  Q --> U[Repositories: summaries and owner]
  W --> U
  D --> E[Feature editor / Draft coordinator]
```
Componentes standalone e feature lazy-loaded. ShellFacade mantém estado visual, não dados de tarefas nem regras comerciais; Router source of truth da rota; feature facades fornecem projeções; DetailHost gerencia único editor e intenção de navegação, delega persistência e dirty ao domínio; ToastComponent global único; Entitlements servidor decide recursos PRO, não nav. Rotas públicas sem shell privado; demo isolada. 
Estrutura-alvo (T08, migrar aos poucos): apps/web/src/app/shell/{app-shell,sidebar,header,bottom-nav,drawer,detail-host,create-menu,search-overlay,shell-facade,layout-preferences,shortcuts}; packages/ui componentes e tokens; packages/domain/application ports; features/{tasks,notes,projects,calendar,settings}; worker módulos de API; não mover arquivos agora. 
## Layout responsivo
Desktop >=1200 CSS px: sidebar 248px, rail 64px, header compacto, workspace flex min-width:0, scroll de conteúdo; board 4 colunas somente se largura útil permitir >=240px/coluna, senão adaptar/scroll interno com alternativa lista. Tablet 768–1199: rail por padrão, drawer/expansão sob demanda, duas colunas ou lista. Mobile <768: header, drawer modal secundário, bottom nav Tarefas/Notas/Calendário/Mais, lista/abas por status (todos 4), Criar acessível por toque, sem forçar projeto. Reflow a 320, zoom 200%, safe-area-inset, keyboard e Android back; bottom nav não deve encobrir conteúdo/foco. 36px alvo desktop e 48px touch/narrow, densidade não reduz área. 
Desktop detail panel não modal, sem aria-modal e sem trap; conteúdo do quadro continua utilizável, abrir com foco no heading/primeiro campo, retorno ao disparador se disponível. Expandir painel sem recriar editor/rascunho. Tablet modal/sheet e mobile full screen, background inert, focus trap, Escape/back/close com guard, retorno de foco. Não abrir dois editores independentes do mesmo item; troca de rota, resultado de pesquisa ou tarefa usa coordenador. T20/T21 decidem composição tarefa/nota, conteúdo lazy. 
## Migração
1. Estabilizar baseline T07/08 (build/testes/CI). 2. Importar tokens/appearance e catálogos T11–13, compatibilizar aliases. 3. Introduzir shell e rotas filhas com guard, adaptador legado; retirar header duplicado somente após teste. 4. Reaproveitar outputs do header/tarefas e sheet existente; refatorar monólitos em features e centralizar Escape; verificar login/logout, deep links, scroll, focus, draft e status reais. 5. Integrar projetos T15, board T16, busca/CRUD T17, notas T20, calendário T22, Android T26, planos T27. 6. Regressão contínua e cutover autorizado. Não duplicar stores, requests ou mutações; sem placeholder habilitado como recurso comercial. 
Referências: https://angular.dev/guide/routing/define-routes ; https://angular.dev/guide/routing/show-routes-with-outlets ; https://angular.dev/guide/routing/route-guards ; https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ ; https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ ; https://www.w3.org/TR/WCAG22/ .
