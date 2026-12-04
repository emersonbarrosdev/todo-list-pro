# Evidências e critérios de aceitação
Executados 43 checks JavaScript isolados com as funções serializadas em shell-policy.mjs e checks.mjs, fixtures sintéticas; reproduzir node docs/design/14-app-shell/checks.mjs. Não foi executado Node local, Angular, navegador ou Android nesta etapa.
- PASS default preferences
- PASS invalid version defaults
- PASS invalid fields normalized
- PASS desktop expanded
- PASS desktop rail restored
- PASS tablet rail
- PASS mobile drawer and bottom
- PASS mobile list without altering desktop preference
- PASS touch target minimum
- PASS desktop target
- PASS detail adapts
- PASS login starts tasks
- PASS explicit route respected
- PASS unknown or disabled route fallback
- PASS resume explicit last section
- PASS resume unavailable fallback
- PASS Ctrl K
- PASS Cmd K
- PASS no modifier no shortcut
- PASS editor protected
- PASS modal protected
- PASS disabled shortcuts
- PASS IME and repeat ignored
- PASS other modifier ignored
- PASS already handled ignored
- PASS clean navigation
- PASS dirty asks
- PASS dirty save pending
- PASS dirty discard explicit
- PASS dirty cancel stays
- PASS saving blocks navigation
- PASS search accent and prefix ranking
- PASS search only summaries
- PASS other owner and trash excluded
- PASS empty short long query
- PASS no owner no results
- PASS limit enforced
- PASS device preference restored
- PASS other device independent
- PASS other account isolated
- PASS zero or unknown indicator hidden
- PASS meaningful alerts shown
- PASS create types
## Limitações e testes pendentes
Protótipo HTML responsivo não foi renderizado/testado em navegador, não usa Angular/CDK, ícones são símbolos de referência, fontes fallback T11, cinco temas disponíveis para avaliação, não entitlement real; demonstração usa localStorage para prefs inofensivas e dados em memória. Detalhe abre via painel desktop e dialog mobile/tablet; resize/foco/guard exigem QA. Busca é fixture local, não autorização de API, não indexação D1; teste de owner em memória não substitui BOLA. Não há alteração de rotas reais, tests E2E, build, instalação ou APK. Baseline T07 ainda a revalidar. 
Gates: 320/390/768/1024/1440/1920, 5 temas e 3 idiomas, escala 150% e zoom 200%, teclado e TalkBack/NVDA, drawer/modal foco e back, rail names/tooltip, navegação/rotas antigas/explicit deep links e returnUrl seguro, ausência de duplicação header/requests, filtros e busca com 2000 tarefas/1000 notas (sintéticos), latência e rows_read medidos, offline/incomplete, race/cancel, isolamento, restore prefs por conta/dispositivo e erro storage, view mobile sem sobrescrever desktop, save local/falha/conflict/draft antes de close e navegação browser back, resize durante edição, nenhum toast falso, Android safe area/keyboard/edge-to-edge, PRO não invade núcleo, screenshot baseline revisado humano e axe auxiliar. Não lançar rotas vazias nem oferta de recursos indisponíveis. 
