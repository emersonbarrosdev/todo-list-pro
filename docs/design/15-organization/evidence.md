# Evidências — Tarefa 15
Executado localmente com Python + SQLite 3.46.1, :memory:, PRAGMA foreign_keys=ON. 24 checks aprovados. Comando: python docs/design/15-organization/test_organization.py. Hashes Git dos arquivos locais executados: organization.sql 1549567198d7c4483f244d5ad9679ca75cc47f1b; test_organization.py dc7f0afa1d9bc9468c07a2cce0282ba57bdf01d8. 
- PASS free folder cap
- PASS folder text bytes
- PASS cross-owner folder
- PASS cannot delete occupied folder
- PASS detach preserves project
- PASS deleted folder invalid
- PASS restore folder cap
- PASS pro folder cap
- PASS downgrade preserves folders
- PASS free pin cap
- PASS pin and favorite independent
- PASS duplicate favorite
- PASS cross-owner mark
- PASS multiple targets
- PASS restore pin cap
- PASS archive target cannot be pinned
- PASS archive preserves mark
- PASS pro pin cap
- PASS downgrade preserves pins
- PASS free favorite cap
- PASS cross-owner task transfer
- PASS failed multi-step operation rolled back
- PASS project trash preserves task and independent note
- PASS foreign key integrity
Limites: fixture mínima com formato de tabelas T09 e trigger de quota bytes simplificado, NÃO execução do schema completo, D1, auth, API, concorrência multi-conexão, offline, histórico ou vínculo de notas. Rejeições verificam IntegrityError sem checar cada código; teste de preservação nota verifica nota independente sintética, não exclusivas/vínculos. Cap favoritos PRO não testado, nem todos limites de bytes, restore projeto, log/ack/revisões, purga ou ordenação. SQL não implementa toda lógica de serviço, não substitui migração. Protótipo HTML não renderizado/testado no browser, dados em memória, sem backend/assinatura. 
Próximos testes: aplicar extensão ao schema integral T09 e migrações legadas sintéticas; simular 5/20 pastas, 10/50 pins, 100/1000 favoritos, +1 e downgrade, contadores/bytes/tombstones, testes D1 concorrentes (duas operações no último slot), reordenação/rebalance, rollback de operações multi-entidade com eventos/ack, preflight e alterações concorrentes, FK e autorização A/B em cada rota, arquivo/restauração/quota, notas exclusivas e independentes, sincronização Web/Android online/offline/conflito, perda de rede e retry, T11 contraste 5 temas e T12 3 idiomas, 320/390/768/1440, keyboard/TalkBack, E2E. Sem dados reais ou deploy.
