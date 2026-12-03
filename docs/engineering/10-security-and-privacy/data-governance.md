# Inventário de tratamento e fornecedores
LGPD: finalidade, adequação, necessidade, transparência, segurança, prevenção e responsabilização. Registro de operações (art. 37), base legal por finalidade, não consentimento geral. Bases abaixo candidatas para revisão, não parecer. Nottiva controla cadastro/operação/telemetria; em conteúdo profissional de terceiros pode atuar como operadora sob instruções de cliente controlador, papel depende do caso e contrato; avaliar DPA com cliente e obrigações próprias.
| Dados | Finalidade | Base candidata | Compartilhamento/retensão proposta |
|---|---|---|---|
| e-mail, identificador, perfil, sessão | autenticar e prestar serviço | contrato/procedimentos preliminares | Clerk/Cloudflare, enquanto conta ativa e obrigações posteriores |
| tarefas, notas, código, projetos, metadados e legado | persistir, sincronizar, exportar | contrato para dados do usuário; terceiros/sensíveis exigem análise própria | D1, cache local, backups; até exclusão/conta; lixeira 30 dias |
| histórico PRO | recuperação | contrato | 5 versões/30 dias, conforme quota |
| operações/revisões/tombstones | integridade e prevenção replay | contrato/legítimo interesse avaliado | 90 dias candidato, sem body após purga |
| registros de acesso IP/data/hora | segurança/obrigação legal quando aplicável | obrigação legal ou legítimo interesse documentado | segregar; Marco Civil art.15 6 meses quando aplicável; não confundir com analytics |
| logs técnicos | diagnóstico, segurança | legítimo interesse com teste de balanceamento | 30 dias candidato, minimizados; incidentes preservados conforme lei |
| analytics de uso | melhoria produto | consentimento para opcionais ou legítimo interesse após análise | agregação, sem conteúdo; 90 dias candidato bruto, anonimização real quando possível |
| cobrança/recibo/status | assinatura, tributos, fraude | contrato/obrigação legal/exercício direitos | Stripe/Play candidatos; prazo fiscal a confirmar, sem cartão/CVV |
| termos/avisos e direitos | comprovar aceite e atendimento | contrato/obrigação legal/exercício direitos | versão/hash/data, prazo legal a validar |
| seleção para IA/tradução | resultado solicitado | contrato ou consentimento específico conforme caso; avaliar terceiros | local preferido; remoto só homologado e avisado, retenção conforme fornecedor |
| suporte | responder solicitações | contrato/legítimo interesse ou obrigação legal | acesso restrito; 90 dias após encerramento candidato, exceções legais |
Dados sensíveis: art.11 LGPD exige base própria; não usar legítimo interesse/contrato comum como licença genérica. Produto não direcionado a armazenamento de dados sensíveis/credenciais; usuário orientado a minimizar, sem excluir responsabilidade da Nottiva. Público adulto como proposta a validar, revisão art.14 e proteção digital de menores antes de liberar. Não coletar localização precisa, contatos, microfone/câmera por padrão; permissões específicas quando justificadas. Não publicidade nem venda de dados no lançamento. Sem fingerprint invasivo.
## Registro de fornecedores (status)
| Serviço | Status | Fluxo e avaliação |
|---|---|---|
| Cloudflare Workers/D1/Static Assets | integração identificada no repo; configuração real pendente | hospedagem, conteúdo, IP/metadados; verificar DPA, subprocessadores, localização e backup |
| Clerk | integração identificada; produção/Mobile pendentes | e-mail, identidade, sessão, metadados; DPA e retenção |
| Google login | candidato | OAuth mínimo, dados de identidade; não enviar notas |
| Google ML Kit | candidato | texto processado no dispositivo; SDK pode enviar métricas técnicas/download; atribuição/termos |
| Translator API navegador | candidato | local onde suportado, verificar comportamento e downloads |
| Cloud Translation | fallback candidato NÃO habilitado | envio remoto, verificar data use, DPA, região e billing; não usar sem aprovação |
| Workers AI | candidato | inferência remota, no training e retenção padrão limitada segundo docs, exceções stateful/log/cache; desabilitar logging/caching de conteúdo |
| GroqCloud | candidato | endpoint/tier/configuração e políticas de retenção verificadas antes da homologação; não afirmar ZDR universal |
| Gemini Free | apenas protótipo sintético | termos proíbem envio de dados pessoais/sensíveis/confidenciais; treinamento/revisão possíveis, não produção com notas reais |
| Stripe / Google Pay / Play Billing | candidatos | checkout, identidade/recibos, status; validar papéis controlador/operador e termos |
## Homologação e transferência internacional
Por fornecedor: identificar entidade contratada, serviço/tier/modelo, licenças uso comercial, finalidade/categorias, DPA e subprocessadores, país/rota e retenção, treinamento/revisão humana, controles deleção/incident notification, segurança/criptografia, custo/limite, versão termos e evidência. Não afirmar que plano gratuito equivale a privacidade. Transferência internacional requer base legal e mecanismo aplicável art.33 e Resolução ANPD 19/2024 (ex.: cláusulas-padrão brasileiras incorporadas ao contrato quando cabíveis; DPA estrangeiro sozinho não prova conformidade). Verificar mecanismos/decisões vigentes e contratos; bloquear provedor se não houver solução. Registrar no inventário real e política, links e versão antes de habilitar; reavaliar mudanças. Não enviar notas para homologação (dados sintéticos). RIPD/avaliação de impacto para riscos elevados, LIA para legítimo interesse e registro das decisões. 
