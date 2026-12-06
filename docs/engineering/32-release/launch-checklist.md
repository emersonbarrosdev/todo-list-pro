# Checklist de lançamento (nenhum gate fechado automaticamente)

> Planejamento vigente: consultar docs/engineering/32-release/strategy-authority.md. Especificações comerciais anteriores são históricas; não implementar divisão de planos ou preços antigos. Nenhuma autorização de publicação.
## G0 — Identidade e contas
- [ ] Busca marca/parecer e domínio, handle, logo aprovado; contato público, conta Google 2FA; confirmar tipo Play/contabilidade/endereço público; taxa US$25 só owner.
- [ ] Conta developer verificada, appId e version/signing protegidos; perfil pagamentos e merchant conforme regras, sem segredo em repo.
## G1 — Engenharia e dados
- [ ] M00–M12 revisados, 9 P0 fechados com evidência, P1 lançamento T04 validados, CI green no SHA, 80% domínio/matriz crítica, SCA/NOTICE, branch protection verificada sem bypass.
- [ ] Contratos/backup independente/restore e migração legado/attachment hashes, D1 concurrency/idempotency, no false save, trash/downgrade no loss, quota/capacity; tenant/test data separados.
- [ ] Web E2E, Android APK e AAB assinados e hashes, 64bit/16KB/target API, real devices, OTA/update migration, accessibility/performance/security; Play Billing sandbox/Stripe, no duplicate/real charge, refund/restore and renewal, PRO gating. 
## G2 — Comercial/legal
- [ ] Copy PT/EN/ES revisada, preço Web equivalente mensal R$7,49 + R$89,90 cobrados por ano/49,7%; checkout/Android total principal; gratuito 25/3/2 lista/Claro; sem trial; features somente disponíveis. 
- [ ] Termos/política LGPD revisados por responsável/consultoria, controller/contact/retention/legal basis, direito reembolso aplicável CDC, conta deletion dentro app e link web público, export/rights free, consent/analytics, actual provider data mapping; Notti atendimento humano e canal real, staff RBAC+MFA.
- [ ] ASO título <=30, short <=80, long <=4000, icon512, feature graphic1024x500, screenshots reais PT/EN/ES, categoria, conteúdo rating IARC, ads declaration no ads, target audience, Data safety inclusive SDKs e closed tracks, app access test account instructions independent de OTP expiring (official Clerk test flow/reviewer authorized only, sem production bypass), permission declarations, support URL, account deletion URL.
## G3 — Beta, lançamento
- [ ] Internal test (até 100 conforme regra vigente, verificar), feedback e pre-launch report; closed test >=12 opt-in consecutivos14 dias para conta pessoal nova, convidar15–20, feedback real; request production access e revisão Google, não presumir aprovação.
- [ ] 10–20 usuários validação T02 (2 rodadas), medir compreensão preço/tarefa+nota e retenção, sem loss; beta gradual, nenhum ad in-app, orgânico; capacidade e suporte em operação; no paid campaign antes 1000 real + demais gates + owner budget.
- [ ] PR final main com evidence manifest T31 22 gates passed com revisão independente; autorização explícita do proprietário para merge e depois publicação/monetização; release notes, tag/commit/hash e rollback; staged release quando suportado, monitor crashes/ANR/feedback/refunds/capacity; pause/rollback se regressão.
Fontes Google: https://support.google.com/googleplay/android-developer/answer/14151465?hl=pt-br ; https://support.google.com/googleplay/android-developer/answer/10787469 ; https://support.google.com/googleplay/android-developer/answer/13327111 ; https://support.google.com/googleplay/android-developer/answer/9214102 ; https://support.google.com/googleplay/android-developer/answer/9859152 . Data Safety depende de implementação real, não preencher por suposição. Não autoriza publicação.

## Complemento obrigatório de planejamento Google Play (05/12/2026)
Consulte [dossiê Google Play](google-play-readiness.md); conferir todos os entregáveis na homologação, sem marcar gates automaticamente.

## Mercado — critérios propostos após aprovação 06/12/2026
Ver ../../product/30-growth/market-positioning.md. Comprovar demo local sem Clerk/D1, preçoR$ 5,99 nas três primeiras mensalidades, depois R$ 9,98 e ausência de anual/Free/PRO, recuperação e exportação pós-expiração, política de retenção aprovada, quota2MiB e reserva, beta15–20 e até50 clientes condicionados, entrevistas e capacidade. Nenhum gate liberado.
