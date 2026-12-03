# Evidências de execução — 03/12/2026
Ambiente isolado Python sqlite3, SQLite 3.46.1, banco em memória, foreign_keys=ON. Comando: python test_schema.py na pasta desta documentação. Sem acesso remoto a D1, Worker, dados reais, Android ou CI. 
```text
PASS task without project
PASS foreign owner project rejected
PASS foreign owner link rejected
PASS exclusive note cannot move
PASS exclusive task id immutable
PASS one live link per note
PASS independent note edits
PASS project quota rollback
PASS free 500/501 lines and UTF8 64KiB boundary
PASS PRO line and byte ceiling
PASS history cap 5
PASS trash releases active count not bytes; restore
PASS downgrade preserves and permits reduction
PASS idempotent replay and stale revision rollback
PASS later failure rolls back earlier quota change
PASS synthetic legacy variants preserve raw fields and map status
PASS isolated backup restore and integrity
17 checks passed; SQLite 3.46.1; SHA256 c3cf11bb5bceb062a776c37ab46be558c5a655d307267aee893777aeb21bbe96
```
Primeira execução detectou erro no helper de teste: INSERT OR IGNORE suprimia CHECK de teto PRO. Corrigido para ON CONFLICT(owner,hash) DO NOTHING, que limita dedup ao conflito de chave; nova execução verde. Acrescentado teste de imutabilidade do exclusive_task_id e hash da operação completa no ensaio. SHA256 do SQL final acima, blob Git esperado ececf632e6c1133979bfb81e9fa3d4e6a0dffd12; test_schema.py esperado 51106c73900f5f705383ca3d9bd255a7a38c9de6. 
Limitações: 17 cenários, não cobertura total. PRO testa 5000 linhas aceitas e 5001/524289 bytes rejeitados, não teste positivo de exatamente 512 KiB; Free testa 500/501 e 64 KiB com UTF8. Quota agregada: projeto testado, não todas as fronteiras de tarefas/notas/bytes, nem concorrência multi-conexão. History testa cap de 5 registros artificiais, não histórico real de revisões/idade. Lixeira testa contagem/restore, não expiração ou purga. Teste idempotência sequencial nota; não D1 batch cloud, replay com hash diferente, cursor, eventos multi-entidade, bootstrap, concorrência real ou falha de rede. Fixture legado é 2 objetos sintéticos inseridos e preservados, não migrador integral nem execução de migrations originais. Backup: SQLite backup() em memória com integrity_check, FK e dumps iguais, não backup independente cloud. SQL contém regras de protótipo; demais invariantes e validação runtime descritas nos documentos. Nenhuma conclusão de segurança da API. Gates antes de usar: T10 auth, D1 local/remote autorizado, migration rehearsal real, quota/reconciliação, índices e carga, restore e todos cenários pendentes.
