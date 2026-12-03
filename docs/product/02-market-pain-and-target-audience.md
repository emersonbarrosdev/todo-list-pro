# Nottiva — Tarefa 02: dor, público-alvo e proposta de valor

Data: 03/12/2026. Status: decisões aprovadas pelo proprietário; especificação concluída, validação empírica pendente. Precede Tarefa 03 (concorrentes). Complementa [Tarefa 01](01-brand-and-product-strategy.md) e [kit de marca aprovado](../brand/nottiva/v1/README.md).

## Decisões aprovadas (registro)
1. Público prioritário: profissionais, freelancers e autônomos.
2. Dor principal: informações dispersas e sobrecarga mental.
3. Diferencial comercial: tarefas e notas conectadas com simplicidade.
4. Promessa: Organize suas ideias e tarefas sem complicação.
5. Validar com 10 a 20 usuários reais e coletar feedback antes de investir em marketing.
6. Demonstração prática antes de exigir cadastro.
7. Produtividade individual no lançamento, preparada para expansão futura.

## Posicionamento e limites
Nottiva é um espaço de produtividade individual que conecta captura de ideias, notas, tarefas, projetos e prazos com continuidade Web e Android. Brasil inicialmente; PT-BR, EN, ES na interface. Slogan: Suas ideias em ação. Não vender como ERP, gestor corporativo ou chatbot. Não prometer eliminar todos os esquecimentos, reduzir ansiedade clínica ou ganhos de produtividade não medidos.
Público secundário: estudantes e uso pessoal. Hipóteses de perfis (não personas pesquisadas): profissional de tecnologia que registra requisitos e pendências; freelancer/autônomo que alterna clientes e prazos; criador que captura ideias e transforma em entregas. Priorizar recrutamento dos dois primeiros sem excluir o terceiro.
Manter Web, entregar Android instalável, conta e dados sincronizados. Tarefas e notas básicas no gratuito; tradução do conteúdo, assistente e estatísticas apenas PRO. Sem publicidade no lançamento, sem pressupor orçamento de mídia paga. Preços ainda candidatos: R$ 9,99/mês; R$ 71,88/ano (R$ 5,99/mês equivalente, economia R$ 48,00 ou 40,04%). Limites e sustentabilidade a validar nas tarefas 05/06.

## Evidências e hipóteses
Microsoft Work Trend Index 2025: 48% dos trabalhadores entrevistados relatam trabalho caótico e fragmentado; pesquisa global de 31 mil profissionais em 31 mercados. Fonte: https://www.microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday/ . Evidência contextual, não amostra de clientes brasileiros da Nottiva, nem prova de demanda ou de pagamento.
H1: público alterna ferramentas para registrar notas e tarefas e relata perda de contexto.
H2: nota vinculada a tarefa reduz esforço de localizar informação comparada à rotina atual.
H3: demonstração antes do cadastro permite compreender benefício e criar primeiro item sem ajuda.
H4: continuidade Web/Android gera uso recorrente em situações reais.
H5: parte dos usuários recorrentes considera pagar por tradução, assistente e estatísticas nos preços candidatos.
Não tratar hipóteses como resultados; avaliar alternativas gratuitas e custos de troca na Tarefa 03.

## Jornada e requisitos de experiência
- Descoberta: headline sobre a dor, promessa aprovada, exemplo realista de nota conectada a tarefa. CTA recomendado: Experimentar gratuitamente.
- Demonstração: dados de exemplo claramente rotulados e experiência interativa sem conta, sem usar informações reais de outros usuários. Avaliar modo visitante local e migração voluntária após cadastro; arquitetura na Tarefa 08. Avisar limites de persistência e evitar perda de rascunhos na transição.
- Ativação: criar nota, criar tarefa e vinculá-las, sem tour obrigatório; ajuda contextual opcional. Cadastro para sincronizar, sem cartão para plano gratuito.
- Retenção: abrir o mesmo conteúdo em Web/Android, criar captura rápida, consultar prazos, retomar atividades. Notificações opcionais, sem pressão artificial.
- Conversão: oferecer PRO quando benefício for pertinente; deixar preço total, renovação e cancelamento claros. Não bloquear o fluxo gratuito de tarefas e notas por IA.
- FAQ em accordion acessível, Quem somos com informações reais, privacidade/termos/suporte. Skeleton em carregamentos assíncronos reais, estados de erro e vazio. Não inventar métricas ou depoimentos.
- Evitar menus e configurações que antecedam a primeira ação, linguagem técnica no PT-BR, anúncios no lançamento, bloqueios destrutivos e exclusão sem duas etapas.

## Plano de validação (a executar quando houver protótipo funcional)
Recrutar 10–20 adultos que lidem com demandas individuais, usem computador e Android e tenham rotina de anotações/tarefas. Buscar variedade de familiaridade tecnológica, incluir usuários satisfeitos com alternativas gratuitas e evitar amostra apenas de amigos. Exemplo: 5–8 profissionais, 5–8 freelancers/autônomos, até 4 criadores, total 10–20 sem dupla contagem. Recrutamento orgânico por contatos voluntários e comunidades que permitam convite; sem ads. Duas rodadas de 5–10, corrigindo principais problemas entre elas; se apenas 10 participantes, 5 por rodada. Pesquisa qualitativa, não representativa do mercado. Referência metodológica: https://www.nngroup.com/articles/usability-testing-101/ e https://www.nngroup.com/articles/usability-test-checklist/.
Antes de mostrar o produto, perguntar: conte sobre a última vez que anotou uma demanda; onde guardou informações e como as encontrou; quais ferramentas usou; quando perdeu contexto; o que funciona bem hoje; o que já paga; o que faria trocar. Evitar perguntas indutivas.
Sessão moderada de 20–30 minutos com cenário fictício, sem ensinar o caminho:
1. Ver landing/demonstração e explicar com as próprias palavras o que o produto resolve.
2. Registrar uma ideia, sem cadastro.
3. Criar uma tarefa com prazo e vincular a nota.
4. Encontrar a nota e mover a tarefa para em andamento/concluído.
5. No protótipo Android sincronizado, retomar o mesmo item após autenticação e capturar outra nota.
6. Consultar planos e explicar a diferença, preço anual total e renovação. Perguntar se consideraria pagar e por quê, sem simular cobrança real.
Testar com consentimento, dados fictícios, identificadores pseudônimos P01...; não colocar informações pessoais, gravações ou conteúdo de notas no repositório público. Registrar observações agregadas e anonimizadas; gravação só com autorização específica. Excluir dados brutos conforme prazo definido antes do recrutamento. Sem coleta de texto de tarefas na telemetria.
Rodada de uso opcional de 7 dias após sessão, com convite consentido. Medir retorno e continuidade, sem notificação invasiva. Registrar desistências e denominadores.

## Critérios iniciais de decisão (metas propostas, não benchmarks)
- Compreensão: >=80% dos participantes explicam a integração de tarefas e notas sem ajuda após demonstração.
- Ativação: >=80% criam e vinculam nota/tarefa sem intervenção, mediana <=2 minutos entre entrada no ambiente de demonstração e vínculo criado; registrar tempo e erros.
- Recuperação: >=80% encontram a nota vinculada sem ajuda.
- Continuidade: >=80% dos participantes que testam ambas as plataformas retomam o mesmo item; nenhum caso de perda silenciosa de dados.
- Retenção exploratória: >=50% dos participantes que aceitaram teste de 7 dias retornam em outro dia e realizam ação útil. Reportar contagens, denominadores e abandonos.
- Preço: coletar justificativas e intenção espontânea por plano; intenção declarada não é venda. Conversão real será medida após produto e pagamento funcionais.
- Zero bloqueador de perda de dados, exposição de dados ou impossibilidade de executar fluxo principal antes de ampliar divulgação.
Metas ajustáveis após piloto; amostra pequena não prova significância estatística. Se não atingir, analisar problemas, corrigir e repetir teste antes de investir em aquisição. Não condicionar desenvolvimento inicial à conclusão de um teste ainda sem protótipo.

## Instrumentação futura (sem implementação agora)
Eventos mínimos, sem conteúdo de notas/tarefas: demo_started, note_created, task_created, note_linked, task_status_changed, signup_completed, sync_completed, pricing_viewed, subscription_started. Metadados mínimos: identificador pseudônimo de sessão/conta conforme privacidade, plataforma, timestamp, versão; evitar duplicação e PII. Validar base legal/consentimento e retenção na Tarefa 10. Funil: visita -> demo -> primeira ação útil (nota vinculada) -> cadastro -> retorno -> PRO; segmentar Web/Android, visitantes versus contas. Métrica candidata: usuários ativos semanais que realizam ação útil; não confundir eventos repetidos com usuários distintos.
Ficha de sessão: ID, perfil, ferramenta atual, dor relatada, cenário, sucesso independente/assistido/falha, duração, observações, severidade, intenção de pagamento, próxima ação. Consolidar contagens anonimizadas.

## Quatro ambições
Velocidade: medir tempo para capturar e encontrar. Altitude: medir compreensão, retorno e conclusão, não número de telas. Profundidade: entrevistas sobre comportamento passado + teste observado + iteração. Alcance: visitante reconhece problema e percebe benefício antes de cadastro.

## Encerramento e próximo passo
Entregue: decisões, hipóteses, jornada, roteiro, métricas e critérios. Pendente: recrutar e testar com usuários quando protótipo estiver disponível; não alegar pesquisa primária executada. Sem mudança funcional, publicação ou merge. Tarefa 03: benchmark de concorrentes diretos, indiretos e substitutos; comparar fluxos, Web/Android, preços por canal/região, restrições free/pro, notas/tarefas, funil e oportunidades verificáveis. Aguardar aprovação do escopo antes de executar.
