"""SQLite reference tests. Default: actual T09 schema from repository; --fixture: minimal compatible subset."""
import hashlib, pathlib, sqlite3, sys
P = pathlib.Path(__file__).resolve().parent
BASE = P.parent.parent / 'engineering/09-data-architecture/schema.sql'
NOW = '2026-12-04T03:22:00Z'
FIXTURE = """
CREATE TABLE nv_accounts(id TEXT PRIMARY KEY,clerk_id TEXT UNIQUE,plan TEXT,created_at TEXT);
CREATE TABLE nv_usage(owner TEXT PRIMARY KEY REFERENCES nv_accounts(id),notes INTEGER DEFAULT 0,bytes INTEGER DEFAULT 0);
CREATE TRIGGER account_usage AFTER INSERT ON nv_accounts BEGIN INSERT INTO nv_usage(owner) VALUES(NEW.id); END;
CREATE TRIGGER quota BEFORE UPDATE ON nv_usage WHEN NEW.notes>OLD.notes AND NEW.notes>CASE (SELECT plan FROM nv_accounts WHERE id=NEW.owner) WHEN 'pro' THEN 1000 ELSE 100 END OR NEW.bytes>OLD.bytes AND NEW.bytes>CASE (SELECT plan FROM nv_accounts WHERE id=NEW.owner) WHEN 'pro' THEN 104857600 ELSE 10485760 END BEGIN SELECT RAISE(ABORT,'QUOTA_EXCEEDED'); END;
CREATE TABLE nv_tasks(owner TEXT REFERENCES nv_accounts(id),id TEXT,title TEXT,archived INTEGER DEFAULT 0,revision INTEGER DEFAULT 1,updated_at TEXT,deleted_at TEXT,PRIMARY KEY(owner,id));
CREATE TABLE nv_content(owner TEXT REFERENCES nv_accounts(id),hash TEXT,mode TEXT,format_version INTEGER,body TEXT,lines INTEGER,bytes INTEGER,PRIMARY KEY(owner,hash));
CREATE TRIGGER content_immutable BEFORE UPDATE ON nv_content BEGIN SELECT RAISE(ABORT,'IMMUTABLE_CONTENT'); END;
CREATE TABLE nv_notes(owner TEXT REFERENCES nv_accounts(id),id TEXT,title TEXT,content_hash TEXT,origin_id TEXT,exclusive_task_id TEXT,archived INTEGER DEFAULT 0,revision INTEGER DEFAULT 1,updated_at TEXT,deleted_at TEXT,PRIMARY KEY(owner,id),FOREIGN KEY(owner,content_hash) REFERENCES nv_content(owner,hash),FOREIGN KEY(owner,origin_id) REFERENCES nv_notes(owner,id),FOREIGN KEY(owner,exclusive_task_id) REFERENCES nv_tasks(owner,id));
CREATE TABLE nv_links(owner TEXT REFERENCES nv_accounts(id),id TEXT,task_id TEXT,note_id TEXT,revision INTEGER DEFAULT 1,updated_at TEXT,deleted_at TEXT,PRIMARY KEY(owner,id),FOREIGN KEY(owner,task_id) REFERENCES nv_tasks(owner,id),FOREIGN KEY(owner,note_id) REFERENCES nv_notes(owner,id));
CREATE UNIQUE INDEX one_link ON nv_links(owner,note_id) WHERE deleted_at IS NULL;
CREATE TABLE nv_history(owner TEXT,note_id TEXT,revision INTEGER,title TEXT,content_hash TEXT,saved_at TEXT,PRIMARY KEY(owner,note_id,revision),FOREIGN KEY(owner,note_id) REFERENCES nv_notes(owner,id),FOREIGN KEY(owner,content_hash) REFERENCES nv_content(owner,hash));
CREATE TRIGGER note_insert AFTER INSERT ON nv_notes BEGIN UPDATE nv_usage SET notes=notes+(NEW.archived=0 AND NEW.deleted_at IS NULL),bytes=bytes+length(CAST(NEW.title AS BLOB))+(SELECT bytes FROM nv_content WHERE owner=NEW.owner AND hash=NEW.content_hash) WHERE owner=NEW.owner; END;
CREATE TRIGGER note_update AFTER UPDATE ON nv_notes BEGIN UPDATE nv_usage SET notes=notes+(NEW.archived=0 AND NEW.deleted_at IS NULL)-(OLD.archived=0 AND OLD.deleted_at IS NULL),bytes=bytes+length(CAST(NEW.title AS BLOB))-length(CAST(OLD.title AS BLOB))+(SELECT bytes FROM nv_content WHERE owner=NEW.owner AND hash=NEW.content_hash)-(SELECT bytes FROM nv_content WHERE owner=OLD.owner AND hash=OLD.content_hash) WHERE owner=NEW.owner; END;
CREATE TRIGGER note_delete AFTER DELETE ON nv_notes BEGIN UPDATE nv_usage SET notes=notes-(OLD.archived=0 AND OLD.deleted_at IS NULL),bytes=bytes-length(CAST(OLD.title AS BLOB))-(SELECT bytes FROM nv_content WHERE owner=OLD.owner AND hash=OLD.content_hash) WHERE owner=OLD.owner; END;
"""
db=sqlite3.connect(':memory:'); db.execute('PRAGMA foreign_keys=ON')
db.executescript(FIXTURE if '--fixture' in sys.argv else BASE.read_text()); db.executescript((P/'link-guards.sql').read_text())
passed=[]
def check(name, ok):
    assert ok,name
    passed.append(name)
def reject(name, fn):
    try:
        with db: fn()
    except sqlite3.IntegrityError: passed.append(name)
    else: raise AssertionError(name)
def content(owner,body):
    h=hashlib.sha256(b'plain\x001\x00'+body.encode()).hexdigest()
    db.execute('INSERT INTO nv_content(owner,hash,mode,format_version,body,lines,bytes) VALUES(?,?,?,?,?,?,?) ON CONFLICT(owner,hash) DO NOTHING',(owner,h,'plain',1,body,1+body.count('\n'),len(body.encode())))
    return h
def note(owner,id,h,kind='independent',origin=None,task=None):
    db.execute('INSERT INTO nv_notes(owner,id,title,content_hash,note_kind,origin_id,exclusive_task_id,updated_at) VALUES(?,?,?,?,?,?,?,?)',(owner,id,id,h,kind,origin,task,NOW))
def link(owner,id,task,n): db.execute('INSERT INTO nv_links(owner,id,task_id,note_id,updated_at) VALUES(?,?,?,?,?)',(owner,id,task,n,NOW))
def val(sql,args=()): return db.execute(sql,args).fetchone()[0]
def body(id): return val('SELECT c.body FROM nv_notes n JOIN nv_content c ON c.owner=n.owner AND c.hash=n.content_hash WHERE n.owner=? AND n.id=?',('a',id))
with db:
    for o in ['a','b']:
        db.execute('INSERT INTO nv_accounts(id,clerk_id,plan,created_at) VALUES(?,?,?,?)',(o,o,'free',NOW))
        for t in ['t1','t2']: db.execute('INSERT INTO nv_tasks(owner,id,title,updated_at) VALUES(?,?,?,?)',(o,t,t,NOW))
    h=content('a','origem'); hb=content('b','origem'); note('a','o',h); note('b','o',hb)
    note('a','a1',h,'copy','o'); link('a','l1','t1','a1'); note('a','a2',h,'copy','o'); link('a','l2','t2','a2')
check('dedup por conta',val('SELECT count(*) FROM nv_content')==2)
check('quota logica por instancia',val("SELECT notes FROM nv_usage WHERE owner='a'")==3)
reject('original nao pode ser linkada',lambda:link('a','bad','t1','o'))
reject('origem copia nao permitida',lambda:note('a','bad',h,'copy','a1'))
reject('origem inexistente',lambda:note('a','bad',h,'copy','missing'))
reject('segundo vinculo ativo',lambda:link('a','bad','t2','a1'))
reject('vinculo entre contas',lambda:link('b','bad','t1','a1'))
reject('conteudo imutavel',lambda:db.execute("UPDATE nv_content SET body='alterado' WHERE owner='a'"))
with db:
    h2=content('a','editada A'); db.execute("UPDATE nv_notes SET content_hash=?,revision=2 WHERE owner='a' AND id='a1'",(h2,))
check('COW preserva original e B',body('a1')=='editada A' and body('a2')==body('o')=='origem')
reject('desvincular sem retirar link',lambda:db.execute("UPDATE nv_notes SET note_kind='independent',origin_id=NULL WHERE owner='a' AND id='a1'"))
with db:
    db.execute("UPDATE nv_links SET deleted_at=?,revision=2 WHERE owner='a' AND id='l1'",(NOW,))
    db.execute("UPDATE nv_notes SET note_kind='independent',origin_id=NULL,revision=3 WHERE owner='a' AND id='a1'")
check('detach preserva corpo e id',body('a1')=='editada A')
check('detach nao cria nova nota',val("SELECT notes FROM nv_usage WHERE owner='a'")==3)
reject('link aposentado nao reativa',lambda:db.execute("UPDATE nv_links SET deleted_at=NULL WHERE owner='a' AND id='l1'"))
with db:
    note('a','e',h,'exclusive',task='t1'); link('a','le','t1','e')
reject('exclusiva nao pode transferir',lambda:db.execute("UPDATE nv_notes SET exclusive_task_id='t2' WHERE owner='a' AND id='e'"))
reject('exclusiva nao vira avulsa',lambda:db.execute("UPDATE nv_notes SET note_kind='independent',exclusive_task_id=NULL WHERE owner='a' AND id='e'"))
with db:
    db.execute("UPDATE nv_tasks SET deleted_at=?,trash_group='g' WHERE owner='a' AND id='t1'",(NOW,)); db.execute("UPDATE nv_notes SET deleted_at=?,trash_group='g' WHERE owner='a' AND exclusive_task_id='t1' AND deleted_at IS NULL",(NOW,))
check('trash exclusiva preserva copia',val("SELECT count(*) FROM nv_notes WHERE owner='a' AND deleted_at IS NOT NULL")==1 and body('a2')=='origem')
reject('nova exclusiva em tarefa excluida',lambda:note('a','bad',h,'exclusive',task='t1'))
with db:
    db.execute("UPDATE nv_tasks SET deleted_at=NULL,trash_group=NULL WHERE owner='a' AND id='t1'"); db.execute("UPDATE nv_notes SET deleted_at=NULL,trash_group=NULL WHERE owner='a' AND exclusive_task_id='t1' AND trash_group='g'")
check('restore grupo exclusivo',val("SELECT count(*) FROM nv_notes WHERE owner='a' AND deleted_at IS NOT NULL")==0)
with db:
    db.execute("UPDATE nv_notes SET origin_id=NULL,revision=revision+1 WHERE owner='a' AND origin_id='o'"); db.execute("DELETE FROM nv_notes WHERE owner='a' AND id='o'")
check('purga origem preserva B',body('a2')=='origem' and val("SELECT note_kind FROM nv_notes WHERE owner='a' AND id='a2'")=='copy')
reject('GC bloqueado por referencia',lambda:db.execute("DELETE FROM nv_content WHERE owner='a' AND hash=?",(h,)))
with db:
    for i in range(97): note('a','fill'+str(i),h)
check('100 notas ativas',val("SELECT notes FROM nv_usage WHERE owner='a'")==100)
def over():
    note('a','overflow',h,'copy','a1'); link('a','overflow','t2','overflow')
reject('quota rollback de nova copia',over)
check('sem nota parcial',val("SELECT count(*) FROM nv_notes WHERE owner='a' AND id='overflow'")==0)
# A copied note survives permanent task removal; a history reference protects an old body.
with db:
    db.execute("UPDATE nv_tasks SET deleted_at=? WHERE owner='a' AND id='t2'",(NOW,))
    db.execute("UPDATE nv_links SET deleted_at=? WHERE owner='a' AND id='l2'",(NOW,))
    db.execute("UPDATE nv_notes SET note_kind='independent',origin_id=NULL,revision=revision+1 WHERE owner='a' AND id='a2'")
    db.execute("DELETE FROM nv_links WHERE owner='a' AND task_id='t2'")
    db.execute("DELETE FROM nv_tasks WHERE owner='a' AND id='t2'")
check('purga tarefa preserva copia independente',body('a2')=='origem' and val("SELECT note_kind FROM nv_notes WHERE owner='a' AND id='a2'")=='independent')
with db:
    db.execute("UPDATE nv_accounts SET plan='pro' WHERE id='a'")
    orphan=content('a','versao antiga'); db.execute("INSERT INTO nv_history(owner,note_id,revision,title,content_hash,saved_at) VALUES('a','a1',1,'a1',?,?)",(orphan,NOW))
reject('GC bloqueado por historico',lambda:db.execute("DELETE FROM nv_content WHERE owner='a' AND hash=?",(orphan,)))
with db:
    db.execute("DELETE FROM nv_history WHERE owner='a' AND note_id='a1'"); db.execute("DELETE FROM nv_content WHERE owner='a' AND hash=? AND NOT EXISTS(SELECT 1 FROM nv_notes WHERE owner='a' AND content_hash=?) AND NOT EXISTS(SELECT 1 FROM nv_history WHERE owner='a' AND content_hash=?)",(orphan,orphan,orphan))
check('GC sem referencias permitido',val("SELECT count(*) FROM nv_content WHERE owner='a' AND hash=?",(orphan,))==0)
def invalid_second():
    note('a','batch1',h,'copy','a1'); link('a','batch1','t1','batch1'); note('a','batch2',h,'copy','a1'); link('a','batch2','missing','batch2')
reject('lote rollback apos segunda falha',invalid_second)
check('lote sem persistencia parcial',val("SELECT count(*) FROM nv_notes WHERE owner='a' AND id IN ('batch1','batch2')")==0)
check('integridade FK',db.execute('PRAGMA foreign_key_check').fetchall()==[])
for n in passed: print('PASS',n)
print(len(passed),'checks passed;',sqlite3.sqlite_version,'fixture' if '--fixture' in sys.argv else 'T09 schema')
