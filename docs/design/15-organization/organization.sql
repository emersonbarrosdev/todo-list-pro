-- Experimental extension of T09 schema. Not a production migration.
CREATE TABLE nv_folders (
 owner TEXT NOT NULL REFERENCES nv_accounts(id), id TEXT NOT NULL,
 name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 120), position INTEGER NOT NULL CHECK(position>=0),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>=1), updated_at TEXT NOT NULL, deleted_at TEXT,
 PRIMARY KEY(owner,id)
);
CREATE INDEX nv_folder_list ON nv_folders(owner,deleted_at,position,id);
CREATE TRIGGER nv_folder_identity BEFORE UPDATE OF owner,id ON nv_folders BEGIN SELECT RAISE(ABORT,'IMMUTABLE_ID'); END;
CREATE TRIGGER nv_folder_cap_insert BEFORE INSERT ON nv_folders WHEN NEW.deleted_at IS NULL BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM nv_folders WHERE owner=NEW.owner AND deleted_at IS NULL)>= (SELECT CASE plan WHEN 'pro' THEN 20 ELSE 5 END FROM nv_accounts WHERE id=NEW.owner) THEN RAISE(ABORT,'FOLDER_LIMIT') END;
END;
CREATE TRIGGER nv_folder_cap_restore BEFORE UPDATE OF deleted_at ON nv_folders WHEN OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM nv_folders WHERE owner=NEW.owner AND deleted_at IS NULL)>= (SELECT CASE plan WHEN 'pro' THEN 20 ELSE 5 END FROM nv_accounts WHERE id=NEW.owner) THEN RAISE(ABORT,'FOLDER_LIMIT') END;
END;
CREATE TRIGGER nv_folder_bytes_insert AFTER INSERT ON nv_folders BEGIN UPDATE nv_usage SET bytes=bytes+length(CAST(NEW.name AS BLOB)) WHERE owner=NEW.owner; END;
CREATE TRIGGER nv_folder_bytes_update AFTER UPDATE OF name ON nv_folders BEGIN UPDATE nv_usage SET bytes=bytes+length(CAST(NEW.name AS BLOB))-length(CAST(OLD.name AS BLOB)) WHERE owner=NEW.owner; END;
CREATE TRIGGER nv_folder_bytes_delete AFTER DELETE ON nv_folders BEGIN UPDATE nv_usage SET bytes=bytes-length(CAST(OLD.name AS BLOB)) WHERE owner=OLD.owner; END;
CREATE TABLE nv_project_organization (
 owner TEXT NOT NULL, project_id TEXT NOT NULL, folder_id TEXT, position INTEGER NOT NULL DEFAULT 0 CHECK(position>=0),
 icon TEXT NOT NULL DEFAULT 'folder' CHECK(icon IN('folder','briefcase','book','home','code','target')),
 color TEXT NOT NULL DEFAULT 'neutral' CHECK(color IN('neutral','purple','blue','green','amber','pink')),
 PRIMARY KEY(owner,project_id), FOREIGN KEY(owner,project_id) REFERENCES nv_projects(owner,id), FOREIGN KEY(owner,folder_id) REFERENCES nv_folders(owner,id)
);
CREATE INDEX nv_project_folder ON nv_project_organization(owner,folder_id,position,project_id);
CREATE TRIGGER nv_placement_identity BEFORE UPDATE OF owner,project_id ON nv_project_organization BEGIN SELECT RAISE(ABORT,'IMMUTABLE_ID'); END;
CREATE TRIGGER nv_placement_insert BEFORE INSERT ON nv_project_organization WHEN NEW.folder_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM nv_folders WHERE owner=NEW.owner AND id=NEW.folder_id AND deleted_at IS NULL) THEN RAISE(ABORT,'INVALID_FOLDER') END;
END;
CREATE TRIGGER nv_placement_update BEFORE UPDATE OF folder_id ON nv_project_organization WHEN NEW.folder_id IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM nv_folders WHERE owner=NEW.owner AND id=NEW.folder_id AND deleted_at IS NULL) THEN RAISE(ABORT,'INVALID_FOLDER') END;
END;
CREATE TRIGGER nv_folder_detach BEFORE UPDATE OF deleted_at ON nv_folders WHEN OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM nv_project_organization WHERE owner=OLD.owner AND folder_id=OLD.id) THEN RAISE(ABORT,'FOLDER_NOT_EMPTY') END;
END;
CREATE TABLE nv_marks (
 owner TEXT NOT NULL REFERENCES nv_accounts(id), id TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN('pin','favorite')),
 project_id TEXT, task_id TEXT, note_id TEXT, position INTEGER NOT NULL DEFAULT 0 CHECK(position>=0),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>=1), updated_at TEXT NOT NULL, deleted_at TEXT,
 CHECK((project_id IS NOT NULL)+(task_id IS NOT NULL)+(note_id IS NOT NULL)=1), PRIMARY KEY(owner,id),
 FOREIGN KEY(owner,project_id) REFERENCES nv_projects(owner,id), FOREIGN KEY(owner,task_id) REFERENCES nv_tasks(owner,id), FOREIGN KEY(owner,note_id) REFERENCES nv_notes(owner,id)
);
CREATE UNIQUE INDEX nv_mark_project ON nv_marks(owner,kind,project_id) WHERE project_id IS NOT NULL;
CREATE UNIQUE INDEX nv_mark_task ON nv_marks(owner,kind,task_id) WHERE task_id IS NOT NULL;
CREATE UNIQUE INDEX nv_mark_note ON nv_marks(owner,kind,note_id) WHERE note_id IS NOT NULL;
CREATE INDEX nv_mark_list ON nv_marks(owner,kind,deleted_at,position,id);
CREATE TRIGGER nv_mark_identity BEFORE UPDATE OF owner,id,kind,project_id,task_id,note_id ON nv_marks BEGIN SELECT RAISE(ABORT,'IMMUTABLE_MARK'); END;
CREATE VIEW nv_mark_active_targets AS
 SELECT owner,'project' AS type,id FROM nv_projects WHERE archived=0 AND deleted_at IS NULL
 UNION ALL SELECT owner,'task',id FROM nv_tasks WHERE archived=0 AND deleted_at IS NULL
 UNION ALL SELECT owner,'note',id FROM nv_notes WHERE archived=0 AND deleted_at IS NULL;
CREATE TRIGGER nv_mark_insert BEFORE INSERT ON nv_marks WHEN NEW.deleted_at IS NULL BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM nv_mark_active_targets WHERE owner=NEW.owner AND type=CASE WHEN NEW.project_id IS NOT NULL THEN 'project' WHEN NEW.task_id IS NOT NULL THEN 'task' ELSE 'note' END AND id=coalesce(NEW.project_id,NEW.task_id,NEW.note_id)) THEN RAISE(ABORT,'INVALID_TARGET') END;
 SELECT CASE WHEN (SELECT count(*) FROM nv_marks WHERE owner=NEW.owner AND kind=NEW.kind AND deleted_at IS NULL)>=(SELECT CASE WHEN NEW.kind='pin' THEN CASE plan WHEN 'pro' THEN 50 ELSE 10 END ELSE CASE plan WHEN 'pro' THEN 1000 ELSE 100 END END FROM nv_accounts WHERE id=NEW.owner) THEN RAISE(ABORT,'MARK_LIMIT') END;
END;
CREATE TRIGGER nv_mark_restore BEFORE UPDATE OF deleted_at ON nv_marks WHEN OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM nv_mark_active_targets WHERE owner=NEW.owner AND type=CASE WHEN NEW.project_id IS NOT NULL THEN 'project' WHEN NEW.task_id IS NOT NULL THEN 'task' ELSE 'note' END AND id=coalesce(NEW.project_id,NEW.task_id,NEW.note_id)) THEN RAISE(ABORT,'INVALID_TARGET') END;
 SELECT CASE WHEN (SELECT count(*) FROM nv_marks WHERE owner=NEW.owner AND kind=NEW.kind AND deleted_at IS NULL)>=(SELECT CASE WHEN NEW.kind='pin' THEN CASE plan WHEN 'pro' THEN 50 ELSE 10 END ELSE CASE plan WHEN 'pro' THEN 1000 ELSE 100 END END FROM nv_accounts WHERE id=NEW.owner) THEN RAISE(ABORT,'MARK_LIMIT') END;
END;
