# Semântica e regras
| Fonte | Indicador | Token T11 |
|---|---|---|
| todo | A fazer | neutral |
| in_progress | Em andamento | info |
| in_review | Em revisão | warning |
| done | Concluído | success |
| blocked | Impedida | danger |
| due civil < hoje, não done | Atrasada | danger |
| due civil = hoje, não done | Vence hoje | warning |
| due civil amanhã a +3, não done | Vence em breve | warning |
| qa not_started | Revisão não iniciada | neutral |
| qa pending | Revisão pendente | warning |
| qa approved | Revisão aprovada | success |
| qa rejected | Revisão reprovada | danger |
| high/low | Prioridade alta/baixa | danger/neutral |
| sync conflict/error/rejected | Conflito/falha/envio recusado | danger |
| sync pending/syncing | Salvo no dispositivo/sincronizando | info |
| favorite/pinned | Favorita/fixada | accent |
Não usar só cor; ícone + texto/nome acessível, sem status repetido em coluna óbvia. Impedimento segue T16: motivo obrigatório, candidato 500 caracteres, confirmação antes de avanço inclusive conclusão, manter flag até ação explícita Resolver impedimento. Reabertura/retorno não limpa motivo. Legado impedido sem motivo exibir necessidade de regularizar, nunca fabricar. Resolver remove flag e motivo ativo, preservação histórica conforme retenção T19/T31; sem autoavançar. Ação rápida salva só intenção de resolver; editor dirty coordenação T14/17. Motivo completo somente detalhes por padrão; no card indicar condição e acesso a motivo, não carregar textos extensos. 
Prazo: data civil válida no fuso da conta/dispositivo conforme T22; projetar due_at legado explicitamente sem conversão errada, usar hoje civil derivado e recalcular no midnight/focus/resume/timezone change; não salvar flags de atraso. Done não recebe alerta de atraso mesmo com data passada; data original permanece; reabertura recalcula. Próximo vencimento +3 é destaque candidato, filtro +7 T17 não muda. Horários de lembrete são instantes separados. 
QA: preservar not_started além dos 3 resultados visíveis; pending/rejected exigem motivo, approved opcional, nenhuma conclusão automática por QA. Resultado não altera estado. Proposta workRevision independente da revision de metadata, incremento em mudança material (descrição, checklist de trabalho, conteúdo efetivo do escopo quando definido T21), reviewedWorkRevision carimbado na revisão explícita; selos, pin, favorite, posição e prioridade não invalidam por si. Mostrar revisão desatualizada/indeterminada sem sobrescrever resultado; concluir profissional exige confirmação T16 se não approved OU approved stale/unknown; integrar regra com T16 antes de implementação, não afirmar já alterada. Reabertura preserva avaliação histórica e permite nova revisão. 
Reconhecimento: excellent_work (Excelente trabalho, award), goal_achieved (Objetivo alcançado, target), outstanding_delivery (Entrega de destaque, medal). Um selo ativo opcional por tarefa concluída, gratuito nos dois planos, atribuição/remoção/substituição manual, sem XP, ranking, moedas, recompensa ou aprovação automática. Não é certificação de qualidade. Reabertura torna selo dormente, sem apagá-lo; usuário pode remover enquanto aberta, reatribuir somente concluída. Arquivo/lixeira preservam selo, mostrar em consulta apropriada sem alertas operacionais. Sem novos selos PRO no lançamento. 
Hierarquia: conflito/falha/rejeição, impedimento, atraso, QA reprovado visíveis simultaneamente; secundários vencimento, QA outros resultados, prioridade, sync pendente, favorito/fixado; até 2 secundários na versão compacta e botão Mais N com acesso por toque/teclado; não esconder críticos mesmo estreito (quebrar linha). Contagens checklist/notas próprias, não badges repetidos. Selo discreto separado de alertas. 
Feedback: só após commit durável local de transição explícita para done; anúncio único “Concluída · salva neste dispositivo” se pendente, não “sincronizada” sem ack. Deduplicar operationId, não animar remote replay/retry/re-render, mesma coluna, criação direta done ou restore sem transição. Opt-in animação breve 180ms T11, sem som/confetes, OS/manual reduced motion prevalecem; anúncio acessível independente. Sem ação automática de selo.