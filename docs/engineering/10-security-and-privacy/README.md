# Nottiva — Tarefa 10: segurança, autenticação e LGPD

> **Revisão T30 — 04/12/2026:** Minutas e mapa de dados devem incorporar analytics opcional, Notti e admin RBAC; não publicáveis. [Fonte vigente](../../product/30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

Data: 03/12/2026. Entrega: especificação de segurança, minutas jurídicas NÃO publicáveis, controles e testes de política isolados. Não é certificação, revisão jurídica profissional, implementação ou homologação. Complementa T05/06, [T07](../07-codebase-audit.md), T08 e T09. Nenhum ambiente, dado real, configuração Clerk, cobrança ou código funcional alterado.

## Decisões aprovadas
1. Clerk condicionado à validação Web/Android. 2. E-mail OTP e Google se gratuito. 3. MFA opcional se gratuito. 4. JWT rigoroso e rotação. 5. OWASP Top 10/API/ASVS/MASVS. 6. HTTPS, autorização e proteção de dados/segredos. 7. Termos versionados e política antes de cadastro. 8. Transparência de fornecedores IA/tradução e avisos contextuais. 9. Processamento local/minimização, bloqueio de incompatíveis. 10. Direitos LGPD gratuitos. 11. Limites API por conta/IP/global. 12. Ambientes separados, sem mock em prod. 13. Telemetria minimizada. 14. Resposta a incidentes. 15. Minutas completas e revisão jurídica antes de lançar.
MFA Clerk produção exige plano pago conforme documentação consultada; adiar sem contratação. Google login requer configuração OAuth própria e teste; nenhuma ativação feita. Público 18+ no lançamento é recomendação complementar sujeita a aprovação/revisão legal, não restrição previamente aprovada. Não coletar data de nascimento sem necessidade; avaliar proteção de menores e legislação aplicável antes da oferta.
## Entregáveis
- [Modelo de ameaças](threat-model.md)
- [Arquitetura de segurança](security-architecture.md)
- [Registro de tratamento e fornecedores](data-governance.md)
- [Termos de Uso — MINUTA](terms-of-use.pt-BR.md)
- [Política de Privacidade — MINUTA](privacy-policy.pt-BR.md)
- [Fluxos LGPD e incidentes](privacy-and-incidents.md)
- [IA, tradução e arquitetura futura](ai-safety.md)
- [Critérios de aceitação e referências](verification.md)
- [Teste de política isolado](policy-checks.mjs)
As minutas descrevem produto-alvo, não comportamento atual. Campos PENDENTE e cláusulas condicionais impedem publicação. Preencher controlador, CNPJ/identificação aplicável, endereço, contato, prazos legais, fornecedores reais/DPA e transferência, checkout, retenção, dados técnicos SDK, idade e revisão jurídica. PT-BR canônico; EN/ES após aprovação e revisão local. Não aceitar política como autorização irrestrita. Não anunciar E2EE, zero retenção universal ou certificação OWASP.
