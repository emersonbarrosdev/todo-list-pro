# M01 — Parecer preliminar para revisão independente Neon
Status: NOT READY / não homologado. Base M00 4adf7d26461df3857741297c5d3ebcf8de58d449; código examinado 90cb4f92e6a394bb23b3347d8803d9c51337d12f; PR #3 draft. CI 47845955329: quatro jobs aplicáveis aprovados, release-readiness skipped; 84/84 testes, 17 arquivos, cobertura 100% somente domínio monitorado, 7 JS sem marcadores selecionados, audit 0 vulnerabilidades reportadas. Não equivale a certificação de produção. Novo contrato OpenAPI e teste de mapeamento aguardam CI do commit que contém este parecer.
## Achados de autoauditoria
- BLOQUEADOR: GET /api/profile cria perfil mesmo quando growth=false; schema self-healing também executa DDL em leituras. Impede afirmar leitura pura. Não alterar schema M02 neste parecer.
- BLOQUEADOR: DTO images aceita novos anexos apesar da política de desativação; preservar imagens legadas e validar transições, não simplesmente apagar campos.
- BLOQUEADOR: escritas de projetos e criação de perfil ignoram falhas D1 e podem retornar sucesso falso; corrigir ou demonstrar cobertura no módulo autorizado. Hard delete e migração/sync dependem M02/M03; não declarar sanados.
- BLOQUEADOR: configuração provisória de entitlements nega leitura de contas sem inventário confiável; não ativar sem migração/registro autorizado; exportação não implementada; quota candidata 2 MiB não ativa.
- BLOQUEADOR: rate limiting regional por usuário após JWT não limita abuso pré-auth nem quota global; binding não provisionado, falha fechada; sem teste real Cloudflare.
- BLOQUEADOR: fva recente verifica primeiro fator, não MFA; janela candidata 240s; UX step-up, OTP/Google em tenant Clerk e revogação operacional não homologados.
- PARCIAL: contratos request/DTO e códigos de erro; resposta legada permissiva, OpenAPI histórico preservado. Teste de mapeamento não é validação integral JSON Schema.
- PARCIAL: ausência de quatro marcadores no bundle JS não prova exclusão exaustiva por grafo de módulos. Worker bundle não inspecionado.
- PARCIAL: limites de payload, API client error sanitization e cross-owner mutation/delete precisam ampliação; reauth e limiter testados por interfaces sintéticas, não serviços reais.
- Preservar 22 gates bloqueados, Zero Cost First, Security/Privacy by Design, política Botan Studio. Sem merge, deploy, gastos, ativação ou M02. Nenhum dado real usado.
## Revisão independente solicitada
Neon: reproduzir CI, revisar diff completo, testar negativos listados, verificar blobs permanentes M00, licenças/SBOM e ausência de mocks, revisar compatibilidade e rollback por revert. Parecer preliminar não autoriza integração. Não classificar como concluído sem evidências dos bloqueadores.
