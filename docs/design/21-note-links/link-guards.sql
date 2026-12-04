-- Experimental extension for fresh T09 schema. Inventory/backfill required before existing data.
ALTER TABLE nv_notes ADD COLUMN note_kind TEXT NOT NULL DEFAULT 'independent' CHECK(note_kind IN ('independent','copy','exclusive'));
ALTER TABLE nv_notes ADD COLUMN trash_group TEXT;
ALTER TABLE nv_tasks ADD COLUMN trash_group TEXT;
CREATE TRIGGER nv21_note_kind_insert BEFORE INSERT ON nv_notes BEGIN
 SELECT CASE WHEN (NEW.note_kind='independent' AND (NEW.origin_id IS NOT NULL OR NEW.exclusive_task_id IS NOT NULL)) OR (NEW.note_kind='copy' AND (NEW.origin_id IS NULL OR NEW.exclusive_task_id IS NOT NULL)) OR (NEW.note_kind='exclusive' AND (NEW.exclusive_task_id IS NULL OR NEW.origin_id IS NOT NULL)) THEN RAISE(ABORT,'INVALID_KIND') END;
 SELECT CASE WHEN NEW.note_kind='copy' AND NOT EXISTS(SELECT 1 FROM nv_notes n WHERE n.owner=NEW.owner AND n.id=NEW.origin_id AND n.note_kind='independent' AND n.archived=0 AND n.deleted_at IS NULL) THEN RAISE(ABORT,'INVALID_ORIGIN') END;
 SELECT CASE WHEN NEW.note_kind='exclusive' AND NOT EXISTS(SELECT 1 FROM nv_tasks t WHERE t.owner=NEW.owner AND t.id=NEW.exclusive_task_id AND t.archived=0 AND t.deleted_at IS NULL) THEN RAISE(ABORT,'INVALID_TASK') END;
END;
CREATE TRIGGER nv21_note_kind_update BEFORE UPDATE OF note_kind,origin_id,exclusive_task_id ON nv_notes BEGIN
 SELECT CASE WHEN OLD.exclusive_task_id IS NOT NEW.exclusive_task_id OR (OLD.note_kind<>NEW.note_kind AND NOT(OLD.note_kind='copy' AND NEW.note_kind='independent' AND NEW.origin_id IS NULL AND NOT EXISTS(SELECT 1 FROM nv_links l WHERE l.owner=OLD.owner AND l.note_id=OLD.id AND l.deleted_at IS NULL))) OR (OLD.origin_id IS NOT NEW.origin_id AND NEW.origin_id IS NOT NULL) THEN RAISE(ABORT,'IMMUTABLE_PROVENANCE') END;
 SELECT CASE WHEN (NEW.note_kind='independent' AND (NEW.origin_id IS NOT NULL OR NEW.exclusive_task_id IS NOT NULL)) OR (NEW.note_kind='copy' AND NEW.exclusive_task_id IS NOT NULL) OR (NEW.note_kind='exclusive' AND (NEW.exclusive_task_id IS NULL OR NEW.origin_id IS NOT NULL)) THEN RAISE(ABORT,'INVALID_KIND') END;
END;
CREATE TRIGGER nv21_link_insert BEFORE INSERT ON nv_links WHEN NEW.deleted_at IS NULL BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM nv_notes n JOIN nv_tasks t ON t.owner=n.owner AND t.id=NEW.task_id WHERE n.owner=NEW.owner AND n.id=NEW.note_id AND n.note_kind IN('copy','exclusive') AND n.deleted_at IS NULL AND n.archived=0 AND t.deleted_at IS NULL AND t.archived=0 AND (n.exclusive_task_id IS NULL OR n.exclusive_task_id=t.id)) THEN RAISE(ABORT,'INVALID_LINK') END;
END;
CREATE TRIGGER nv21_link_no_reactivate BEFORE UPDATE OF deleted_at ON nv_links WHEN OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL BEGIN SELECT RAISE(ABORT,'LINK_RETIRED'); END;
-- Active links are never moved or reactivated: trash suspends visibility, detach retires the link.
