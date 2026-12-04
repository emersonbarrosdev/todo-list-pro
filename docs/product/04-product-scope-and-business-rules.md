# Nottiva — Tarefa 04: diferenciais, escopo e regras de negócio

> **Revisão T30 — 04/12/2026:** Free Essencial 25 tarefas, 3 notas, 2 projetos, 1MiB, lista e Claro; Kanban e Dark PRO; preços 1490/8990 centavos. [Fonte vigente](30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

Data: 03/12/2026. Status: escopo aprovado; especificação funcional concluída. Limites comerciais adicionais são propostas para aprovação na Tarefa 05 e validação econômica/técnica nas Tarefas 06/09. Não representa implementação. Este documento prevalece sobre preços e hipóteses anteriores em 01, 02 e 03.

## 1. Decisões aprovadas pelo proprietário
1. Lançamento comercial com P0 e P1 validados, P2 futuro.
2. Gamificação discreta, opcional; selos e conquistas futuras.
3. Texto formatado e texto puro/código.
4. Teto técnico inicial de 512 KiB por nota, ajustável após testes.
5. Sincronização somente de alterações salvas, fila offline, controle de conflitos.
6. Confirmar fechamento de nota alterada; recuperação local de emergência.
7. Armazenar, editar, copiar, exportar código sem executar.
8. Produtividade individual inicialmente; colaboração futura.
9. Bloquear novos anexos de imagem, preservar existentes até migração segura.
10. Offline gratuito, edição local e sincronização ao reconectar.
11. Exportação básica gratuita em TXT, Markdown e JSON.
12. Corrigir funcionalidades reprovadas ou adiar sem comprometer a promessa comercial.
Adendos: R$9,90 mensal e R$74,90 anual; comunicar economia, uso Web e Android na mesma assinatura e benefícios PRO; limitar linhas no gratuito, avisar e oferecer upgrade; sincronização gratuita obrigatória. Tradução do conteúdo, assistente e estatísticas exclusivamente PRO; interface PT-BR/EN/ES gratuita; sem anúncios no lançamento.

## 2. Escopo e critérios de lançamento
P0 essencial: demonstração prática antes de cadastro, conta e autenticação, isolamento de dados, quadro/lista, tarefas sem projeto obrigatório, projetos/pastas/favoritos, notas independentes/vinculadas e editor rico, calendário básico/prazos, pesquisa/filtros básicos, salvar explícito, recuperação local, sync e offline gratuitos, Web e Android instalável, i18n, temas claro/escuro, privacidade, acessibilidade.
P1 diferenciação comercial: modo texto puro/código, exportação básica, selos manuais e feedback de conclusão opcional, temas Purple/Neo/StarPulse, tradução/assistente/estatísticas PRO, assinatura e gestão de direitos, lembretes/notificações, landing/FAQ accordion/Quem somos, funil e instrumentação mínima respeitando privacidade. Exportação, segurança, pagamentos (antes de cobrar), e comunicação honesta são requisitos de release, independentemente do grupo. Skeletons só em carregamento real.
P2 futuro: conquistas automáticas, widget Android, colaboração, integrações externas, iOS, eventual publicidade após avaliação; sem compromisso de data. Não construir IDE, execução de código, RPG, editor de blocos aninhados, marketplace ou gestão empresarial.
Gate: P0 sem bloqueadores e fluxos P1 anunciados testados ponta a ponta em Web/Android; não cobrar por benefício indisponível. Adiar P1 não essencial implica retirar promessa correspondente das ofertas. Validar com 10–20 usuários conforme Tarefa 02 antes de investimento significativo em marketing. APK para teste e AAB para loja, sem merge antes da aprovação geral.

## 3. Preços e proposta comercial
BRL mensal 990 centavos; anual 7490 centavos em cobrança anual única. 12 mensalidades = 11880 centavos; economia = 4390 centavos, 36,95286% (~37%); equivalente mensal anual R$6,24 arredondado (74,90/12). Texto: "Mais possibilidades por menos de R$10 por mês." Mostrar "R$74,90/ano, equivalente a R$6,24/mês; economize R$43,90 (~37%) versus 12 mensalidades de R$9,90". Não apresentar equivalente mensal como valor cobrado mensalmente. Mesmos direitos PRO no mensal/anual, mesma conta Web/Android; moeda e preço final confirmados na loja/checkout antes de cobrança. Sem publicidade nos dois planos inicialmente, sem prometer ausência perpétua. Preços escolhidos pelo proprietário, margem ainda não validada.
Referências de estratégia: ChatGPT mostra limites e upgrade contextual; Google AI destaca benefícios e níveis; Todoist diferencia projetos/filtros; TickTick diferencia capacidade de notas/tarefas. Fontes: https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus ; https://one.google.com/intl/pt_br/about/google-ai-plans/ ; https://www.todoist.com/pricing/ ; https://ticktick.com/upgrade?language=en_us . Não copiar preços, marca ou layout dos concorrentes.

## 4. Matriz de direitos e limites — proposta para Tarefa 05
Recurso | Gratuito | PRO
---|---|---
Conta, Web, Android, sincronização após salvar, offline | sim | sim
Quadro/lista, tarefas e notas independentes/acopladas, edição rica e código | sim | sim
Interface PT-BR/EN/ES, busca simples, prioridade, etiquetas/selos, fixar, calendário básico e lembretes simples | sim | sim
Exportação individual/coletiva básica TXT/Markdown/JSON, leitura/cópia dos próprios dados | sim | sim
Temas | claro/escuro | todos os cinco
Tradução de conteúdo | não | franquia a definir
Assistente inteligente | não | franquia a definir
Estatísticas de produtividade | não | sim
Histórico de versões recuperáveis, filtros salvos e modelos reutilizáveis | não (exceto recuperação local e conflito) | proposta, confirmar escopo/custo antes de anunciar
Calendário avançado (visualizações semanais/planejamento e recorrência avançada) | básico | proposta
Projetos não arquivados | 5 | 50
Tarefas não arquivadas (inclui concluídas) | 200 | 2000
Notas não arquivadas (inclui notas de tarefa) | 100 | 1000
Linhas lógicas por nota | 500 | 5000
Conteúdo por nota | 64 KiB | 512 KiB
Espaço textual persistido por conta | 10 MiB | 100 MiB
Todos os números desta matriz são candidatos, não promessas de capacidade. Teto de 512 KiB já aprovado como limite técnico inicial. Validar custos, número de objetos, payload serializado, espaço de revisões, índices, operações e migração antes de fixar quotas. Evitar "ilimitado". Arquivar libera contagem ativa mas não armazenamento; adotar teto técnico de objetos totais e proteção antiabuso após auditoria, sem esconder limites. Lixeira e histórico consomem quota conforme política explícita a definir. Contagem de notas inclui cada instância independente editável, não cada referência; nota compartilhada como origem não propaga alterações entre tarefas. Contagem e espaço devem ser computados transacionalmente por conta, não apenas no cliente.

## 5. Regras funcionais e critérios de aceitação (planejamento)
### RN01 — Conta e acesso
Uma conta individual e um conjunto de dados/entitlements para Web e Android. Usuário visitante pode testar dados de exemplo antes de cadastro; transferência de conteúdo próprio somente com consentimento. Não exigir cartão no gratuito. Backend autentica e autoriza cada operação; sem acesso cruzado. CA: criar conteúdo na Web com conta A, acessar no Android A; conta B não vê nem altera os dados; logout protege cache e rascunhos. Testar autenticação offline, expiração de sessão e troca de conta.
### RN02 — Tarefas/projetos/organização
Criar tarefa com ou sem projeto; estados sugeridos A fazer/Em andamento/Em revisão/Concluído, impedimento como sinalização (detalhes nas tarefas 15–18). Prioridades, etiquetas, fixar e pesquisa; quadro arrastar e avançar por botão, lista alternativa. Projetos/pastas sem hierarquia complexa. Todas as tarefas como visão global; exclusão individual/coletiva em duas etapas, lixeira e recuperação conforme política. CA: criar sem projeto; mover por ambos meios atualiza mesmo status; busca/lista/calendário refletem estado salvo; cancelamento de exclusão não altera dados; itens arquivados não aparecem por padrão.
### RN03 — Notas e vínculos
Nota avulsa ou criada dentro de tarefa. Nota criada na tarefa fica vinculada exclusivamente àquela tarefa (não transferível; exclusão do vínculo/conteúdo requer confirmação e política de recuperação). Nota avulsa pode ser associada a uma ou mais tarefas por seleção/drag, mantendo origem e instâncias independentes editáveis, com armazenamento físico a otimizar na arquitetura. Não propagar edições de uma instância para outra; desvincular instâncias de notas avulsas não destrói o original ou edições: oferecer salvar como avulsa quando houver divergência; detalhes finais na Tarefa 21. Painel acoplado/abas responsivas, sem anexos novos. CA: criar nota avulsa, associar a duas tarefas, editar A, B/original inalterados; desvincular preserva dados; mobile permite mesmos fluxos. Sem duplicação semântica silenciosa.
### RN04 — Editores e limites
Texto rico simples: títulos, parágrafos, listas, negrito, itálico, sublinhado, links, desfazer/refazer; sanitização e exportação. Texto puro/código: preservar conteúdo, indentação, espaços/tabs; numeração e destaque opcionais; copiar tudo, busca, tela cheia, exportação, nunca executar. Não converter silenciosamente rich text para código; avisar se conversão perde formatação, preservar original até confirmação.
Linhas lógicas: texto puro normaliza CRLF/CR para LF de forma documentada, conta quebras reais (inclusive linha vazia final), não quebras visuais; texto rico utiliza representação textual canônica com separadores de blocos e quebras explícitas, mesma regra Web/backend/Android. Medir bytes UTF-8 do conteúdo canônico (rich text inclui estrutura/formatos persistidos) e validar payload total independente. Limites combinados: 500 linhas/64 KiB Free; 5000/512 KiB PRO propostos. Se usuário exceder, manter rascunho íntegro localmente, impedir apenas novo salvamento acima do limite, mostrar contagem/limite real e opções reduzir, dividir, copiar/exportar, conhecer PRO; nunca truncar. Se exceder teto PRO, explicar limite e alternativas sem ofertar upgrade impossível. Aviso discreto ao atingir 80% de qualquer limite. Aplicar no servidor e cliente; offline indicar estimativa até reconciliação. CA: 499/500/501 e 4999/5000/5001 linhas; 65535/65536/65537 e 524287/524288/524289 bytes; Unicode, CRLF, linha longa, formatação, copy/paste; mesmo resultado entre plataformas; nenhum truncamento.
### RN05 — Salvar, offline, sincronizar, conflito
Digitação não envia conteúdo para servidor; recuperação de emergência local separada. Ao sair com alterações: Salvar/Descartar/Continuar editando. Salvar online confirma persistência e propaga revisão; offline persiste versão local em fila durável (não apenas memória) e sincroniza ao reconectar. Estado visual: não salvo, salvo local, pendente, sincronizando, sincronizado, falha, conflito. Controle otimista de revisão, idempotência, retry e preservação de ambos conteúdos em conflito; não usar last-write-wins silencioso. Ações discretas confirmadas (mover cartão, marcar concluída) equivalem a salvar a ação; não publicar rascunho de editor. CA: editar Web sem salvar não aparece Android; salvar aparece; testar inverso, reconexão, fechar/reabrir, retry, duas edições concorrentes, exclusão confirmada e conta trocada. Metas preliminares p95 abertura editável <=2s, resposta digitação <=100ms, sync online <=5s após persistência, ambiente documentado; 3000 linhas típicas dentro do teto; zero perda silenciosa. Sem garantia antes de medir.
### RN06 — Calendário, UX, i18n, temas
Calendário mostra tarefas com prazo, sem duplicar dados; regras de fuso e recorrência detalhadas na Tarefa 22. Menu lateral recolhível, design responsivo, abas em mobile. PT-BR sem termos ingleses evitáveis, EN/ES completos; idioma da interface distinto de tradução de conteúdo PRO. Claro/escuro gratuitos, três especiais PRO. Skeleton acessível só durante requisição, erro/vazio distinto; animações desligáveis, respeitar movimento reduzido. CA: prazo atualizado reflete calendário; mudar idioma/tema sem perda; navegação teclado/toque e estados carregando/erro/vazio validados.
### RN07 — Gamificação
Selos manuais e celebração breve de conclusão gratuitos, opcionais; não punir inatividade, sem XP/moedas/ranking. Conquistas automáticas P2, não incluir estatísticas históricas no gratuito por disfarce. CA: desativar efeitos mantém fluxo funcional; nenhum bloqueio por não participar.
### RN08 — Recursos PRO e privacidade
Tradutor de seleção/nota inteira com original preservado, aplicação da tradução mediante confirmação; assistente contextual propõe ações antes de executá-las; estatísticas agregadas. Somente PRO com franquias definidas na Tarefa 06, checadas no servidor; sem envio automático de notas/código a serviços externos, aviso de dados confidenciais e minimização. CA: Free não chama APIs pagas; PRO dentro da franquia acessa; esgotamento avisa próximo ciclo; falha externa não altera original; nenhuma ação destrutiva automática.
### RN09 — Limites, upgrade, downgrade
Oferta contextual não bloqueia leitura/cópia/exportação nem destrói rascunho; mostrar motivo específico, uso/limite e preço total; dispensar e continuar gratuitamente. Usuário acima da quota por downgrade/migração mantém dados, pode abrir, copiar, exportar, excluir, arquivar e reduzir conteúdo; bloquear criação/expansão que agrave limite, permitir redução progressiva mesmo ainda acima; nunca excluir ou dessincronizar dados salvos automaticamente. Histórico avançado pode parar de gerar novas versões sem apagar dados automaticamente; política de retenção a definir. Não permitir contornar quotas via múltiplos dispositivos/retries; backend autoridade, mensagens claras em offline/conflitos. CA: cancelamento mantém PRO até fim período pago quando aplicável; expiração aplica Free; nota grande existente íntegra nos dois dispositivos; upgrade restaura limites; teste concorrência e webhook duplicado. Pagamentos/estados definitivos na Tarefa 27; não cobrar duas vezes pela mesma conta.
### RN10 — Anexos e exportação
Novos anexos de imagem bloqueados nos dois planos, inclusive colagem HTML/imagem; preservar acesso e permitir exportar antigos anexos até migração validada. Exportar próprios dados gratuitamente TXT/Markdown (perda de formatação avisada se aplicável) e JSON versionado (tarefas/projetos/notas/vínculos, IDs, datas), conteúdo integral mesmo acima da quota; anexos legados tratados separadamente. CA: migração não perde imagens; sem upload novo; exportações recuperam conteúdo de 3000 linhas, vínculos e Unicode; sem dados de outro usuário. Não executar código exportado.
### RN11 — Comercial, suporte e confiança
Landing e onboarding demonstram dor/valor antes do cadastro; benefícios e limitações de planos explícitos; FAQ accordion acessível; Quem somos com missão/visão/valores reais; termos, privacidade, suporte; sem anúncio inicial ou depoimentos inventados. CA: usuário entende demo e preço anual total; mensal/anual com direitos iguais; recuperar compra e gerir cancelamento por canal; informação de renovação clara; não prometer recursos não liberados.

## 6. Próximo passo
Tarefa 05: aprovar quotas, pacote PRO, eventual teste sem cobrança, oferta contextual, regras de downgrade e comunicação; Tarefa 06 calcula margem incluindo loja, imposto, backend, IA/tradução, usuários gratuitos e custos de sincronização. Revisar proposta antes de implementar. Nenhum código funcional alterado, sem testes de aplicação ou publicação. Branch de evolução mantida; main intocada.
