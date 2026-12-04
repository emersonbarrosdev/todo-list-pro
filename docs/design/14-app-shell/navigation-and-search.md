# Rotas, menu e pesquisa
## Rotas propostas, não implantadas
| Rota | Área |
|---|---|
| / | landing pública futuramente (durante migração manter root compatível) |
| /auth | autenticação; alias /auth/login -> /auth se usado legado |
| /demo | demonstração sem dados reais |
| /terms, /privacy, /delete-account | públicas após T10/revisão |
| /app | redirecionar /app/tasks |
| /app/today | hoje, prazos e atrasadas conforme data civil/fuso |
| /app/tasks | quadro/lista conforme preferência local |
| /app/notes | notas |
| /app/calendar | calendário |
| /app/all | todas as tarefas, inclusive estados; arquivadas por filtro explícito; lixeira separada |
| /app/projects | catálogo |
| /app/projects/:id | contexto projeto |
| /app/trash | lixeira |
| /app/settings | configurações |
| /app/pro | oferta/gerenciamento |
Detalhes: query params detail=task|note|project e id opaco validado, view=expanded opcional; URLs compartilháveis após autenticação, resolver 404 uniforme se não pertence à conta. Query param change na mesma rota pode não disparar CanDeactivate: coordenador central intercepta troca de item/rota/back antes de substituir draft; testar popstate e navegação cancelada, sem loop de history. Nunca colocar texto de nota/título privado/token na URL; não persistir deep link privado como última seção. Guard pai + canActivateChild e servidor independente; returnUrl apenas rota interna permitida (sem open redirect), preserve deep link explícito pós-auth. Root/login normal abre tasks, última view salva; última seção apenas retomada explícita opcional. /settings legado redirect para /app/settings quando migrado; não quebrar bookmark root ou auth. Not found privado genérico. Rotas novas escondidas até feature pronta. 
## Hierarquia
Criar: tarefa/nota/projeto; projeto opcional, seleção contexto apenas se usuário escolher; botão único com popover/menu acessível. Seções Hoje, Tarefas, Notas, Calendário, Todas; Projetos e Fixados recolhíveis; Lixeira, Configurações e Conhecer PRO discretos no rodapé, sem pop-up de venda inicial. Sidebar rail icon-only com accessible name/tooltip no hover e foco, sem itens ocultos inacessíveis (seções projetos/fixados acessíveis via menu/rota); mobile Mais abre drawer com todas as seções. Fixados/projetos/pastas regras T15. Contagens somente prazos/impedimentos e sync útil; não inventar valores durante load/error; não contar dados de outra conta; status do sync não substitui confirmação de save. 
## Pesquisa global inicial (Free e PRO)
Título de tarefas/notas/projetos, não corpo de código ou notas, busca normalizada case/acentos (sem modificar título armazenado), prefixo antes de substring, desempate estável; mínimo 2 caracteres, máximo 120, página candidata 20/máximo 50. Sem IA, sem consulta externa, sem busca em lixeira/arquivados por padrão; filtros explícitos e autorização se futuramente incluídos. Usar cache de resumos por conta; se incompleto e online, endpoint candidato GET /api/v1/search?q&types&cursor&limit ou extensão de list endpoints, contrato a fechar T17 antes de implementar; nunca logar query privada, Cache-Control no-store, bind parameters e owner JWT, sem SQL dinâmico; considerar POST de busca se evitar query em logs de infra, sem mutação. Debounce candidato 250ms somente remoto, cancelamento/sequence guard, não enviar cada tecla; paginação e resultados limitados, medir rows_read/custo D1, sem FTS de corpo até justificativa. Offline indicar escopo local/incompleto, sem falso "não existe". Limpar resultados/cache no logout/troca conta, não exibir corpo, não armazenar histórico de pesquisa por padrão. Abrir resultado via DetailHost (projeto navega contexto), respeitar guard de rascunho. Protótipo filtra dados fictícios em memória e não implementa rede.
## Atalhos
Ctrl+K / Cmd+K abre pesquisa se habilitado, sem capturar em input/textarea/select/contenteditable, CodeMirror/editor custom (data-editor, composedPath), modal, IME, repetição ou evento já tratado. Não sobrescrever atalhos nativos de edição/sistema; preventDefault apenas quando ação efetivamente executada; navegador/OS pode reservar combinação, botão sempre disponível. Escape controlado pelo overlay mais alto, sem listeners conflitantes; nunca descartar alterações automaticamente. Atalhos opcionais gratuitos, documentados e desligáveis; sem teclas únicas globais; não adicionar Ctrl+S global que interfere em browser/editor. 
