"""Isolated SQL checks against a minimal T09-shaped fixture, not complete D1 integration."""
import sqlite3
from pathlib import Path
DB=sqlite3.connect(':memory:'); DB.execute('PRAGMA foreign_keys=ON')
DB.executescript('''CREATE TABLE nv_accounts(id TEXT PRIMARY KEY, plan TEXT NOT NULL);
CREATE TABLE nv_usage(owner TEXT PRIMARY KEY REFERENCES nv_accounts(id), bytes INTEGER NOT NULL DEFAULT 0 CHECK(bytes>=0));
CREATE TRIGGER fixture_quota BEFORE UPDATE ON nv_usage WHEN NEW.bytes>OLD.bytes AND NEW.bytes>10485760 BEGIN SELECT RAISE(ABORT,'QUOTA_EXCEEDED'); END;
CREATE TABLE nv_projects(owner TEXT,id TEXT,archived INTEGER DEFAULT 0,deleted_at TEXT,revision INTEGER DEFAULT 1,PRIMARY KEY(owner,id),FOREIGN KEY(owner) REFERENCES nv_accounts(id));
CREATE TABLE nv_tasks(owner TEXT,id TEXT,project_id TEXT,archived INTEGER DEFAULT 0,deleted_at TEXT,PRIMARY KEY(owner,id),FOREIGN KEY(owner,project_id) REFERENCES nv_projects(owner,id));
CREATE TABLE nv_notes(owner TEXT,id TEXT,archived INTEGER DEFAULT 0,deleted_at TEXT,PRIMARY KEY(owner,id));''')
DB.executescript(Path(__file__).with_name('organization.sql').read_text())
q=DB.execute
for owner in ('a','b'):
 q('INSERT INTO nv_accounts VALUES (?,?)',(owner,'free'));q('INSERT INTO nv_usage(owner) VALUES (?)',(owner,));q('INSERT INTO nv_projects(owner,id) VALUES (?,?)',(owner,'p'+owner))
for i in range(110):q('INSERT INTO nv_tasks(owner,id) VALUES (?,?)',('a',f't{i}'))
q("INSERT INTO nv_notes(owner,id) VALUES ('a','n')");DB.commit()
passed=[]
def check(name,condition):
 assert condition,name
 passed.append(name)
def reject(name,sql,args=()):
 try:q(sql,args)
 except sqlite3.IntegrityError:passed.append(name)
 else:raise AssertionError(name)
def folder(id,owner='a'):q('INSERT INTO nv_folders(owner,id,name,position,updated_at) VALUES (?,?,?,?,?)',(owner,id,'Pasta',0,'now'))
def mark(i,target,kind='pin'):q('INSERT INTO nv_marks(owner,id,kind,task_id,updated_at) VALUES (?,?,?,?,?)',('a',i,kind,target,'now'))
for i in range(5):folder(f'f{i}')
reject('free folder cap','INSERT INTO nv_folders(owner,id,name,position,updated_at) VALUES (?,?,?,?,?)',('a','overflow','Pasta',0,'now'))
check('folder text bytes',q("SELECT bytes FROM nv_usage WHERE owner='a'").fetchone()[0]==25)
folder('fb','b')
reject('cross-owner folder','INSERT INTO nv_project_organization(owner,project_id,folder_id) VALUES (?,?,?)',('a','pa','fb'))
q("INSERT INTO nv_project_organization(owner,project_id,folder_id) VALUES ('a','pa','f0')")
reject('cannot delete occupied folder',"UPDATE nv_folders SET deleted_at='now' WHERE owner='a' AND id='f0'")
q("UPDATE nv_project_organization SET folder_id=NULL WHERE owner='a' AND folder_id='f0'");q("UPDATE nv_folders SET deleted_at='now' WHERE owner='a' AND id='f0'")
check('detach preserves project',q("SELECT folder_id FROM nv_project_organization WHERE owner='a' AND project_id='pa'").fetchone()==(None,))
reject('deleted folder invalid',"UPDATE nv_project_organization SET folder_id='f0' WHERE owner='a' AND project_id='pa'")
folder('f5');reject('restore folder cap',"UPDATE nv_folders SET deleted_at=NULL WHERE owner='a' AND id='f0'")
q("UPDATE nv_accounts SET plan='pro' WHERE id='a'");q("UPDATE nv_folders SET deleted_at=NULL WHERE owner='a' AND id='f0'")
for i in range(6,20):folder(f'f{i}')
reject('pro folder cap','INSERT INTO nv_folders(owner,id,name,position,updated_at) VALUES (?,?,?,?,?)',('a','f20','Pasta',0,'now'))
q("UPDATE nv_accounts SET plan='free' WHERE id='a'");q("UPDATE nv_folders SET name='X' WHERE owner='a' AND id='f0'")
check('downgrade preserves folders',q("SELECT count(*) FROM nv_folders WHERE owner='a' AND deleted_at IS NULL").fetchone()[0]==20)
for i in range(10):mark(f'p{i}',f't{i}')
reject('free pin cap',"INSERT INTO nv_marks(owner,id,kind,task_id,updated_at) VALUES ('a','overflow','pin','t10','now')")
mark('favorite0','t0','favorite');check('pin and favorite independent',q("SELECT count(*) FROM nv_marks WHERE owner='a' AND task_id='t0'").fetchone()[0]==2)
reject('duplicate favorite',"INSERT INTO nv_marks(owner,id,kind,task_id,updated_at) VALUES ('a','dup','favorite','t0','now')")
reject('cross-owner mark',"INSERT INTO nv_marks(owner,id,kind,project_id,updated_at) VALUES ('a','cross','favorite','pb','now')")
reject('multiple targets',"INSERT INTO nv_marks(owner,id,kind,task_id,note_id,updated_at) VALUES ('a','multi','favorite','t1','n','now')")
q("UPDATE nv_marks SET deleted_at='now' WHERE owner='a' AND id='p0'");mark('p10','t10')
reject('restore pin cap',"UPDATE nv_marks SET deleted_at=NULL WHERE owner='a' AND id='p0'")
q("UPDATE nv_tasks SET archived=1 WHERE owner='a' AND id='t11'")
reject('archive target cannot be pinned',"INSERT INTO nv_marks(owner,id,kind,task_id,updated_at) VALUES ('a','arch','favorite','t11','now')")
q("UPDATE nv_tasks SET archived=1 WHERE owner='a' AND id='t1'")
check('archive preserves mark',q("SELECT deleted_at FROM nv_marks WHERE owner='a' AND id='p1'").fetchone()==(None,))
q("UPDATE nv_accounts SET plan='pro' WHERE id='a'")
for i in range(12,52):mark(f'p{i}',f't{i}')
reject('pro pin cap',"INSERT INTO nv_marks(owner,id,kind,task_id,updated_at) VALUES ('a','extra','pin','t52','now')")
q("UPDATE nv_accounts SET plan='free' WHERE id='a'")
check('downgrade preserves pins',q("SELECT count(*) FROM nv_marks WHERE owner='a' AND kind='pin' AND deleted_at IS NULL").fetchone()[0]==50)
for i in range(1,100):
 if i in (1,11):continue
 mark(f'fav{i}',f't{i}','favorite')
mark('fav100','t100','favorite');mark('fav101','t101','favorite')
reject('free favorite cap',"INSERT INTO nv_marks(owner,id,kind,task_id,updated_at) VALUES ('a','extra-fav','favorite','t102','now')")
q("UPDATE nv_tasks SET project_id='pa' WHERE owner='a' AND id='t0'")
reject('cross-owner task transfer',"UPDATE nv_tasks SET project_id='pb' WHERE owner='a' AND id='t0'")
DB.commit()
try:
 with DB:
  q("UPDATE nv_tasks SET project_id=NULL WHERE owner='a' AND project_id='pa'")
  q("UPDATE nv_project_organization SET folder_id='fb' WHERE owner='a' AND project_id='pa'")
except sqlite3.IntegrityError:pass
else:raise AssertionError('expected rollback')
check('failed multi-step operation rolled back',q("SELECT project_id FROM nv_tasks WHERE owner='a' AND id='t0'").fetchone()==('pa',))
with DB:
 q("UPDATE nv_tasks SET project_id=NULL WHERE owner='a' AND project_id='pa'")
 q("UPDATE nv_projects SET deleted_at='now' WHERE owner='a' AND id='pa'")
check('project trash preserves task and independent note',q("SELECT project_id FROM nv_tasks WHERE owner='a' AND id='t0'").fetchone()==(None,) and q("SELECT count(*) FROM nv_notes WHERE owner='a'").fetchone()[0]==1)
check('foreign key integrity',q('PRAGMA foreign_key_check').fetchall()==[])
for name in passed:print('PASS',name)
print(f'{len(passed)} checks passed; SQLite {sqlite3.sqlite_version}')
