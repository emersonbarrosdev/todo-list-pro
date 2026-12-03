# Critérios de aceitação, evidências e fontes
## Referências atuais consultadas em 03/12/2026
- OWASP Top 10:2025 https://top10.owasp.org/ ; API Security Top 10:2023 https://owasp.org/API-Security/ ; ASVS 5.0.0 https://asvs.owasp.org/ ; MASVS https://mas.owasp.org/MASVS/ . Alvo controles ASVS relevantes nível 2, MASVS categorias STORAGE/CRYPTO/AUTH/NETWORK/PLATFORM/CODE/RESILIENCE/PRIVACY conforme risco, não certificação.
- Clerk https://clerk.com/docs/guides/sessions/manual-jwt-verification ; https://clerk.com/docs/guides/configure/auth-strategies/sign-up-sign-in-options ; https://clerk.com/pricing ; https://clerk.com/docs/android/guides/configure/auth-strategies/sign-in-with-google ; https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google .
- LGPD https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm ; ANPD incidentes https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis ; transferência https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024 ; Marco Civil https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm ; CDC https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm .
- Google Play https://support.google.com/googleplay/android-developer/answer/10144311 ; https://support.google.com/googleplay/android-developer/answer/13327111 .
- IA https://ai.google.dev/gemini-api/terms ; https://developers.cloudflare.com/workers-ai/platform/data-usage/ ; https://console.groq.com/docs/your-data ; https://developers.google.com/ml-kit/terms ; https://docs.cloud.google.com/translate/data-usage .
## Matriz de controles e testes reais pendentes
| CA | Critério e evidência esperada | Referência / achado |
|---|---|---|
| SEC01 | JWT fixture assinado válido/forjado/expirado, alg/kid/iss/aud/azp/nbf, rotação, revogação, mock prod fail closed; Web/Android mesmo sub | ASVS auth/session, API2; A07/A08 |
| SEC02 | A/B em cada GET/list/create/update/delete/link/export/sync, 404 uniforme e campos owner/plan rejeitados, legado também | OWASP A01/API1/3/5, A06 |
| SEC03 | XSS rich/markdown/URL/clipboard com texto sintético, prepared SQL, CSP e CSRF conforme sessão, SSRF sem URL arbitrária | ASVS encoding/validation, API7, A13 |
| SEC04 | limites streaming bytes/linhas, JSON profundo, quota concorrente, replay, 429, orçamento, nenhuma chamada faturável | API4/6, T09 |
| SEC05 | falha de rede/commit e conflito preservam rascunho, não duplicam quota, logout/troca conta isola dados | T07 A03/A11, MASVS STORAGE/AUTH |
| SEC06 | Web no-store, CORS, headers, cookie/CSRF, segredo ausente bundle/log; Android HTTPS, App Links, Keystore, backups, debug false, bridge | ASVS/MASVS |
| SEC07 | assinatura webhook real sandbox, replay/out-of-order, entitlement e downgrade, compra única | API10, T27 |
| SEC08 | provider não homologado/Free/sem confirmação/segredo/limite bloqueiam, prompt injection não escala tools, output inválido rejeitado; sem log de conteúdo | T24/25 |
| SEC09 | páginas termos/política públicas e versionadas, recusa de IA não bloqueia núcleo, export/correção/revogação e exclusão real, restore reaplica deleções, Data Safety consistente | LGPD/Play, A17 |
| SEC10 | SCA, secret scan, lockfile, CI sem deploy, testes em staging isolado, backup restore e tabletop incident | OWASP supply chain, T07 A15/A20 |
Todos ainda pendentes em produto. Gate: nenhuma falha P0 aberta; build/testes reais, revisão segurança, fornecedores/DPA e avaliação legal, minutas preenchidas/aprovadas, data safety real, restauração testada. Sem dados reais em teste e sem scan invasivo em produção.
## Teste executado nesta entrega
Executados 20 checks síncronos de um modelo de política em JavaScript isolado durante elaboração (mesma função serializada em policy-checks.mjs, pode rodar node policy-checks.mjs). 
- PASS valid verified claim fixture
- PASS unverified signature flag rejected
- PASS wrong issuer rejected
- PASS expired claim rejected
- PASS future nbf rejected
- PASS missing subject rejected
- PASS wrong azp rejected
- PASS missing azp rejected for Web fixture
- PASS wrong audience rejected
- PASS mock rejected
- PASS cross-account denied
- PASS mass assignment denied
- PASS approved remote request allowed
- PASS free remote denied
- PASS no explicit action denied
- PASS unapproved provider denied
- PASS detected secret denied
- PASS quota and global ceiling denied
- PASS billable fallback denied
- PASS Gemini Free real content denied
Limitação: são exemplos de decisões booleanas com fixtures sintéticas, NÃO verificação criptográfica JWT, teste de integração Clerk/Worker/D1, pentest, teste de detector de segredo, prova de quota distribuída ou teste do app. Função recebe verified simulado; nbf/azp/aud são exigidos no perfil Web fictício, fluxo Android real precisa contrato validado. Nenhum build/npm audit/teste E2E/Android realizado nesta tarefa; bloqueios de ambiente T07 ainda não revalidados. Não afirmar vulnerabilidades corrigidas. T09 17 checks SQL permanecem evidência separada. 
