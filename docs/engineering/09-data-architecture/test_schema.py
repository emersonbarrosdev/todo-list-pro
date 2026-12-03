import sqlite3, pathlib, hashlib, json
SQL=pathlib.Path(__file__).with_name('schema.sql').read_text()
db=sqlite3.connect(':memory:'); db.execute('PRAGMA foreign_keys=ON'); db.executescript(SQL)
t='2026-12-03T00:00:00Z'; passed=[]
def check(name, fn):
    fn(); passed.append(name); print('PASS',name)
def fail(fn, contains):
    try:
        with db: fn()
    except sqlite3.IntegrityError as e:
        assert contains in str(e),(contains,str(e)); return
    raise AssertionError('expected '+contains)
def q(s,p=()):return db.execute(s,p)
def content(owner,body):
    h=hashlib.sha256(('plain:1:'+body).encode()).hexdigest();q('INSERT INTO nv_content VALUES(?,?,?,?,?,?,?) ON CONFLICT(owner,hash) DO NOTHING',(owner,h,'plain',1,body,body.count('\n')+1,len(body.encode())));return h
def note(owner,id,h,origin=None,exclusive=None):q('INSERT INTO nv_notes(owner,id,title,content_hash,origin_id,exclusive_task_id,updated_at) VALUES(?,?,?,?,?,?,?)',(owner,id,'Note',h,origin,exclusive,t))
def task(owner,id,project=None):q('INSERT INTO nv_tasks(owner,id,project_id,title,updated_at) VALUES(?,?,?,?,?)',(owner,id,project,'Task',t))
def usage(owner='a'):return q('SELECT projects,tasks,notes,bytes FROM nv_usage WHERE owner=?',(owner,)).fetchone()
def link(id,taskid,noteid,owner='a'):q('INSERT INTO nv_links(owner,id,task_id,note_id,updated_at) VALUES(?,?,?,?,?)',(owner,id,taskid,noteid,t))
with db:
    q("INSERT INTO nv_accounts(id,clerk_id,plan,created_at) VALUES('a','clerk_a','pro',?),('b','clerk_b','free',?)",(t,t));
    q("INSERT INTO nv_projects(owner,id,name,updated_at) VALUES('a','pa','Project',?)",(t,));task('a','t1');task('a','t2','pa');task('b','t3');h=content('a','original');note('a','n0',h);note('a','n1',h,'n0');note('a','n2',h,'n0');link('l1','t1','n1');link('l2','t2','n2');note('a','exclusive',h,exclusive='t1');link('lx','t1','exclusive')
check('task without project',lambda: (q("SELECT project_id FROM nv_tasks WHERE id='t1'").fetchone()==(None,) or (_ for _ in ()).throw(AssertionError())))
check('foreign owner project rejected',lambda:fail(lambda:task('b','bad','pa'),'FOREIGN KEY'))
check('foreign owner link rejected',lambda:fail(lambda:link('bad','t3','n0','b'),'FOREIGN KEY'))
check('exclusive note cannot move',lambda:fail(lambda:link('bad','t2','exclusive'),'INVALID_LINK'))
check('exclusive task id immutable',lambda:fail(lambda:q("UPDATE nv_notes SET exclusive_task_id='t2' WHERE owner='a' AND id='exclusive'"),'IMMUTABLE_EXCLUSIVE_TASK'))
check('one live link per note',lambda:fail(lambda:link('bad','t2','n1'),'UNIQUE'))
def independent():
    with db:
        h2=content('a','changed');q("UPDATE nv_notes SET content_hash=?,revision=2 WHERE owner='a' AND id='n1'",(h2,))
    assert q("SELECT content_hash FROM nv_notes WHERE owner='a' AND id IN('n0','n2')").fetchall()==[(h,),(h,)]
check('independent note edits',independent)
def quota():
    with db:
        for i in range(5):q('INSERT INTO nv_projects(owner,id,name,updated_at) VALUES(?,?,?,?)',('b',str(i),'x',t))
    before=usage('b');fail(lambda:q("INSERT INTO nv_projects(owner,id,name,updated_at) VALUES('b','six','x',?)",(t,)),'QUOTA_EXCEEDED');assert usage('b')==before
check('project quota rollback',quota)
def line_limit():
    with db: h500=content('b','x\n'*499);h501=content('b','x\n'*500);note('b','limit',h500)
    fail(lambda:note('b','over',h501),'NOTE_LIMIT')
    with db: hb=content('b','á'*32768);note('b','bytes',hb);hb2=content('b','á'*32769)
    fail(lambda:note('b','bytes_over',hb2),'NOTE_LIMIT')
check('free 500/501 lines and UTF8 64KiB boundary',line_limit)
def pro_limit():
    with db: note('a','large',content('a','x\n'*4999))
    fail(lambda:content('a','x\n'*5000),'CHECK');fail(lambda:content('a','x'*524289),'CHECK')
check('PRO line and byte ceiling',pro_limit)
def history():
    with db:
        for i in range(1,6):q('INSERT INTO nv_history VALUES(?,?,?,?,?,?)',('a','n0',i,'old',h,t))
    fail(lambda:q('INSERT INTO nv_history VALUES(?,?,?,?,?,?)',('a','n0',6,'old',h,t)),'HISTORY_LIMIT')
check('history cap 5',history)
def trash():
    before=usage();
    with db:q("UPDATE nv_notes SET deleted_at=? WHERE owner='a' AND id='large'",(t,))
    after=usage();assert after[2]==before[2]-1 and after[3]==before[3]
    with db:q("UPDATE nv_notes SET deleted_at=NULL WHERE owner='a' AND id='large'")
    assert usage()==before
check('trash releases active count not bytes; restore',trash)
def downgrade():
    with db:q("UPDATE nv_accounts SET plan='free' WHERE id='a'")
    with db:
        small=content('a','x\n'*999);q("UPDATE nv_notes SET content_hash=? WHERE owner='a' AND id='large'",(small,))
    with db: big=content('a','x\n'*1000)
    fail(lambda:q("UPDATE nv_notes SET content_hash=? WHERE owner='a' AND id='large'",(big,)),'NOTE_LIMIT')
    with db:q("UPDATE nv_accounts SET plan='pro' WHERE id='a'")
check('downgrade preserves and permits reduction',downgrade)
# Local transaction models D1 batch; direct BEGIN not used in production.
def save(op,base,newhash):
    digest=hashlib.sha256(json.dumps(['note','n0','update',base,newhash],separators=(',',':')).encode()).hexdigest()
    with db:
        existing=q('SELECT payload_hash,revision FROM nv_operations WHERE owner=? AND operation_id=?',('a',op)).fetchone()
        if existing:
            assert existing[0]==digest;return existing[1]
        q("UPDATE nv_notes SET content_hash=?,revision=revision+1,updated_at=? WHERE owner='a' AND id='n0' AND revision=? AND deleted_at IS NULL",(newhash,t,base))
        q('INSERT INTO nv_assert VALUES(changes())');q('DELETE FROM nv_assert')
        cur=q("INSERT INTO nv_changes(owner,entity_type,entity_id,revision,deleted,created_at) VALUES('a','note','n0',?,0,?)",(base+1,t));q('INSERT INTO nv_operations VALUES(?,?,?,?,?,?,?,?)',('a',op,digest,'note','n0',base+1,cur.lastrowid,t));return base+1
with db: hnew=content('a','saved')
def sync():
    assert save('op1',1,hnew)==2; before=(usage(),q('SELECT count(*) FROM nv_changes').fetchone(),q('SELECT count(*) FROM nv_operations').fetchone());assert save('op1',1,hnew)==2
    fail(lambda:save('op2',1,h),'CHECK');assert before==(usage(),q('SELECT count(*) FROM nv_changes').fetchone(),q('SELECT count(*) FROM nv_operations').fetchone())
check('idempotent replay and stale revision rollback',sync)
def batchfail():
    before=usage();fail(lambda:(q("UPDATE nv_notes SET title='changed title' WHERE owner='a' AND id='n0'"),q('INSERT INTO nv_assert VALUES(0)')),'CHECK');assert usage()==before
check('later failure rolls back earlier quota change',batchfail)
def migration_fixture():
    # Two synthetic variants based on observed 0001 / 0002 + runtime columns; no production import.
    variants=[{'id':'old1','user_id':'clerk_a','status':'doing','title':'Old','checklist':'[]','metadata':'{"branch":"test"}','due_at':'2026-12-03T23:59:59Z'}, {'id':'old2','user_id':'clerk_a','status':'ready_for_test','project_id':'pa','title':'Old QA','qa_result':'pending','images':'["data:image/png;base64,AAAA"]','work_mode':'qa'}]
    mapping={'todo':'todo','backlog':'todo','doing':'in_progress','in_progress':'in_progress','qa':'in_review','ready_for_test':'in_review','done':'done'}
    with db:
        for r in variants:
            raw=json.dumps(r,ensure_ascii=False);q('INSERT INTO nv_legacy VALUES(?,?,?,?)',('a','tasks',r['id'],raw));q('INSERT INTO nv_tasks(owner,id,project_id,title,status,updated_at) VALUES(?,?,?,?,?,?)',('a',r['id'],r.get('project_id'),r['title'],mapping[r['status']],t))
    assert [json.loads(x[0]) for x in q("SELECT raw_json FROM nv_legacy ORDER BY source_id")]==variants
    assert q("SELECT status FROM nv_tasks WHERE id='old2'").fetchone()==('in_review',)
check('synthetic legacy variants preserve raw fields and map status',migration_fixture)
def backup():
    copy=sqlite3.connect(':memory:');db.backup(copy);assert copy.execute('PRAGMA integrity_check').fetchone()==('ok',);assert copy.execute('PRAGMA foreign_key_check').fetchall()==[];assert list(copy.iterdump())==list(db.iterdump());copy.close()
check('isolated backup restore and integrity',backup)
print(f'{len(passed)} checks passed; SQLite {sqlite3.sqlite_version}; SHA256 {hashlib.sha256(SQL.encode()).hexdigest()}')
