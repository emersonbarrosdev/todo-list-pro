"""Standalone SQLite fixture for local commit/outbox durability. Not an Android adapter."""
import sqlite3, tempfile, pathlib, hashlib, json
SCHEMA = '''
CREATE TABLE entity(owner TEXT NOT NULL,id TEXT NOT NULL,rev INTEGER NOT NULL,body TEXT NOT NULL,PRIMARY KEY(owner,id));
CREATE TABLE outbox(owner TEXT NOT NULL,op TEXT NOT NULL,id TEXT NOT NULL,base INTEGER NOT NULL,body TEXT NOT NULL,digest TEXT NOT NULL,PRIMARY KEY(owner,op),FOREIGN KEY(owner,id) REFERENCES entity(owner,id));
CREATE TABLE draft(owner TEXT,id TEXT,body TEXT,PRIMARY KEY(owner,id));
CREATE TABLE cursor(owner TEXT PRIMARY KEY,seq INTEGER NOT NULL);
CREATE TABLE conflict(owner TEXT,id TEXT,local_body TEXT,remote_body TEXT,PRIMARY KEY(owner,id));
'''
def connect(path):
    db=sqlite3.connect(path)
    db.execute('PRAGMA foreign_keys=ON'); db.execute('PRAGMA journal_mode=WAL'); db.execute('PRAGMA synchronous=FULL')
    return db
def save(db,owner,id,op,base,body):
    digest=hashlib.sha256(json.dumps([id,base,body],ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
    with db:
        db.execute('INSERT INTO entity VALUES(?,?,?,?) ON CONFLICT(owner,id) DO UPDATE SET body=excluded.body',(owner,id,base,body))
        db.execute('INSERT INTO outbox VALUES(?,?,?,?,?,?)',(owner,op,id,base,body,digest))
        db.execute('DELETE FROM draft WHERE owner=? AND id=?',(owner,id))
def get(db,sql,args=()): return db.execute(sql,args).fetchall()
def run():
    checks=[]
    def check(name,ok):
        assert ok,name
        checks.append(name)
    with tempfile.TemporaryDirectory() as tmp:
        path=pathlib.Path(tmp)/'local.db'; db=connect(path); db.executescript(SCHEMA)
        with db: db.execute("INSERT INTO draft VALUES('a','t','unsaved')")
        check('draft no outbox',get(db,'SELECT * FROM outbox')==[])
        save(db,'a','t','op1',0,'saved A'); db.close(); db=connect(path)
        check('saved entity survives close',get(db,"SELECT body FROM entity WHERE owner='a'")==[('saved A',)])
        check('outbox survives close',get(db,"SELECT op,base,body FROM outbox WHERE owner='a'")==[('op1',0,'saved A')])
        check('draft removed on committed save',get(db,'SELECT * FROM draft')==[])
        with db: db.execute("INSERT INTO draft VALUES('a','t','unsaved B')")
        try: save(db,'a','t','op1',0,'should rollback')
        except sqlite3.IntegrityError: pass
        else: raise AssertionError('duplicate must fail')
        check('failed save rolls back entity',get(db,"SELECT body FROM entity WHERE owner='a'")==[('saved A',)])
        check('failed save retains draft',get(db,"SELECT body FROM draft WHERE owner='a'")==[('unsaved B',)])
        save(db,'b','t','op1',0,'saved B')
        check('same id isolated by owner',get(db,"SELECT body FROM entity WHERE owner='b' AND id='t'")==[('saved B',)])
        with db:
            db.execute("INSERT INTO conflict VALUES('a','t','saved A','remote A')")
            db.execute("INSERT INTO cursor VALUES('a',0)")
        check('conflict preserves both',get(db,"SELECT local_body,remote_body FROM conflict WHERE owner='a'")==[('saved A','remote A')])
        try:
            with db:
                db.execute("UPDATE cursor SET seq=5 WHERE owner='a'")
                db.execute("INSERT INTO entity VALUES('a','t',1,'bad')")
        except sqlite3.IntegrityError: pass
        else: raise AssertionError('page must fail')
        check('failed page does not advance cursor',get(db,"SELECT seq FROM cursor WHERE owner='a'")==[(0,)])
        with db:
            db.execute("UPDATE entity SET rev=1 WHERE owner='a' AND id='t'")
            db.execute("DELETE FROM outbox WHERE owner='a' AND op='op1'")
        check('ack removes only own outbox',get(db,'SELECT owner,op FROM outbox')==[('b','op1')])
        check('ack does not jump pull cursor',get(db,"SELECT seq FROM cursor WHERE owner='a'")==[(0,)])
        check('ack does not erase dirty draft',get(db,"SELECT body FROM draft WHERE owner='a'")==[('unsaved B',)])
        with db:
            db.execute('ALTER TABLE outbox ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0')
            db.execute('PRAGMA user_version=2')
        db.close(); db=connect(path)
        check('migration preserves pending op',get(db,'SELECT owner,op,attempts FROM outbox')==[('b','op1',0)])
        check('migration version persists',get(db,'PRAGMA user_version')==[(2,)])
        check('integrity',get(db,'PRAGMA integrity_check')==[('ok',)] and get(db,'PRAGMA foreign_key_check')==[])
        db.close()
    for name in checks: print('PASS',name)
    print(len(checks),'checks passed; SQLite',sqlite3.sqlite_version)
if __name__=='__main__': run()
