# Nottiva — Tarefa 08: System Design
Data: 03/12/2026. Status: arquitetura de referência aprovada em princípio; especificações entregues, implementação e PoCs pendentes. Baseline funcional main 2ccfd2e84a7ce0d7892a371fddce598ae001f5fd; relatório [T07](../07-codebase-audit.md). As 14 decisões do proprietário estão registradas abaixo. Nenhuma instalação, migração, deploy, contratação, configuração de produção ou merge nesta etapa.

## Decisões aprovadas
1. Angular + Capacitor, condicionado à PoC.
2. Um repositório com Web, Android, backend e compartilhados.
3. Frontend modular por domínio, standalone, Signals.
4. Monólito modular Worker por domínio.
5. Signals/serviços, RxJS quando necessário.
6. IndexedDB Web e SQLite Android com interface compartilhada.
7. Sync incremental apenas após salvar, revisão e conflitos.
8. REST versionada, DTOs compartilhados, validação runtime e OpenAPI.
9. Estado confiável de save, confirmação real, fila offline e retry.
10. Entitlements/quotas no servidor, UI reflete.
11. Experiência simples, modelos especializados opcionais.
12. Unitário, integração SQL real, E2E e CI sem deploy automático.
13. Dependências gratuitas, leves, compatíveis e com licença comercial.
14. C4, fluxos, contratos, ADRs e critérios de qualidade.

## Artefatos
- [C4 e topologia](c4.md)
- [Estrutura e responsabilidades](modules.md)
- [Fluxos, consistência e offline](sync-and-flows.md)
- [Contrato OpenAPI 3.1 inicial](openapi.json) e [convenções](api-conventions.md)
- [ADRs](adrs.md)
- [Plano de implementação, PoCs e testes](implementation-and-quality.md)

## Diretrizes e decisões pendentes
Preservar comportamento e URL Web durante transição; separar release Web e APK/AAB com API versionada compatível com clientes antigos. Uma conta, dados e direitos em ambas plataformas. Clerk permanece candidato; não escolher biblioteca SQLite, editor, schema validator ou plugins antes de PoC e revisão de licença. Não ativar cobrança ou serviço externo sem autorização; manter Free First de T06. Não usar server.url remoto em release Android. Android não é cópia de site remoto: assets empacotados e integração nativa, com experiência adaptada a toque e navegação.
A arquitetura propõe revisão inteira por entidade, cursor incremental por conta, IDs UUID criados no cliente, operação idempotente, snapshot consistente para resync, quotas centralizadas, soft delete e dados legados preservados. São decisões de desenho complementares, sujeitas à T09/10/26. Nenhuma garantia de latência ou capacidade sem testes. T07 contém 9 P0 (A01–A08,A11) e 11 P1. Nenhum foi corrigido por este documento.
T09 aprova modelo relacional, migração segura, retenção, armazenamento, índices e capacidade. T10 segurança/LGPD. As especificações das features posteriores detalham os endpoints restantes. Não tratar OpenAPI inicial como API já disponível; não substituir contratos legados até migração testada.
