-- Aurora database relation repair script.
-- Run after making a database backup:
--   npm run db:fix-relations

DELIMITER $$

DROP PROCEDURE IF EXISTS add_column_if_missing $$
CREATE PROCEDURE add_column_if_missing(
  IN p_table_name VARCHAR(64),
  IN p_column_name VARCHAR(64),
  IN p_column_sql TEXT
)
BEGIN
  DECLARE v_exists INT DEFAULT 0;

  SELECT COUNT(*)
  INTO v_exists
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND LOWER(TABLE_NAME) = LOWER(p_table_name)
    AND LOWER(COLUMN_NAME) = LOWER(p_column_name);

  IF v_exists = 0 THEN
    SET @sql = CONCAT(
      'ALTER TABLE `',
      REPLACE(p_table_name, '`', '``'),
      '` ADD COLUMN `',
      REPLACE(p_column_name, '`', '``'),
      '` ',
      p_column_sql
    );
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END $$

DROP PROCEDURE IF EXISTS drop_foreign_keys_for_column $$
CREATE PROCEDURE drop_foreign_keys_for_column(
  IN p_table_name VARCHAR(64),
  IN p_column_name VARCHAR(64)
)
BEGIN
  DECLARE done INT DEFAULT 0;
  DECLARE v_constraint_name VARCHAR(64);

  DECLARE fk_cursor CURSOR FOR
    SELECT DISTINCT rc.CONSTRAINT_NAME
    FROM information_schema.REFERENTIAL_CONSTRAINTS rc
    JOIN information_schema.KEY_COLUMN_USAGE kcu
      ON rc.CONSTRAINT_SCHEMA = kcu.CONSTRAINT_SCHEMA
      AND rc.TABLE_NAME = kcu.TABLE_NAME
      AND rc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
    WHERE rc.CONSTRAINT_SCHEMA = DATABASE()
      AND LOWER(rc.TABLE_NAME) = LOWER(p_table_name)
      AND LOWER(kcu.COLUMN_NAME) = LOWER(p_column_name);

  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

  OPEN fk_cursor;

  read_loop: LOOP
    FETCH fk_cursor INTO v_constraint_name;
    IF done THEN
      LEAVE read_loop;
    END IF;

    SET @sql = CONCAT(
      'ALTER TABLE `',
      REPLACE(p_table_name, '`', '``'),
      '` DROP FOREIGN KEY `',
      REPLACE(v_constraint_name, '`', '``'),
      '`'
    );
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END LOOP;

  CLOSE fk_cursor;
END $$

DELIMITER ;

CALL add_column_if_missing('NewsletterSubscribes', 'userId', 'INT NULL');

UPDATE Staffs s
LEFT JOIN Users u ON u.id = s.userId
SET s.userId = NULL
WHERE s.userId IS NOT NULL
  AND u.id IS NULL;

UPDATE Appointments a
LEFT JOIN Users u ON u.id = a.userId
SET a.userId = NULL
WHERE a.userId IS NOT NULL
  AND u.id IS NULL;

UPDATE Appointments a
LEFT JOIN Staffs s ON s.id = a.staffId
SET a.staffId = NULL
WHERE a.staffId IS NOT NULL
  AND s.id IS NULL;

DELETE b
FROM BlockedSlots b
LEFT JOIN Staffs s ON s.id = b.staffId
WHERE s.id IS NULL;

DELETE r
FROM Reviews r
LEFT JOIN Appointments a ON a.id = r.appointmentId
WHERE a.id IS NULL;

UPDATE Reviews r
LEFT JOIN Users u ON u.id = r.userId
SET r.userId = NULL
WHERE r.userId IS NOT NULL
  AND u.id IS NULL;

UPDATE Reviews r
LEFT JOIN Staffs s ON s.id = r.staffId
SET r.staffId = NULL
WHERE r.staffId IS NOT NULL
  AND s.id IS NULL;

UPDATE NewsletterSubscribes n
LEFT JOIN Users u ON u.id = n.userId
SET n.userId = NULL
WHERE n.userId IS NOT NULL
  AND u.id IS NULL;

UPDATE AuditLogs a
LEFT JOIN Users u ON u.id = a.actorUserId
SET a.actorUserId = NULL
WHERE a.actorUserId IS NOT NULL
  AND u.id IS NULL;

CALL drop_foreign_keys_for_column('Staffs', 'userId');
CALL drop_foreign_keys_for_column('Appointments', 'userId');
CALL drop_foreign_keys_for_column('Appointments', 'staffId');
CALL drop_foreign_keys_for_column('BlockedSlots', 'staffId');
CALL drop_foreign_keys_for_column('Reviews', 'appointmentId');
CALL drop_foreign_keys_for_column('Reviews', 'userId');
CALL drop_foreign_keys_for_column('Reviews', 'staffId');
CALL drop_foreign_keys_for_column('NewsletterSubscribes', 'userId');
CALL drop_foreign_keys_for_column('AuditLogs', 'actorUserId');

ALTER TABLE Staffs
  ADD CONSTRAINT fk_staffs_userId_users_id
  FOREIGN KEY (userId) REFERENCES Users(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

ALTER TABLE Appointments
  ADD CONSTRAINT fk_appointments_userId_users_id
  FOREIGN KEY (userId) REFERENCES Users(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

ALTER TABLE Appointments
  ADD CONSTRAINT fk_appointments_staffId_staffs_id
  FOREIGN KEY (staffId) REFERENCES Staffs(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

ALTER TABLE BlockedSlots
  ADD CONSTRAINT fk_blockedslots_staffId_staffs_id
  FOREIGN KEY (staffId) REFERENCES Staffs(id)
  ON DELETE CASCADE
  ON UPDATE CASCADE;

ALTER TABLE Reviews
  ADD CONSTRAINT fk_reviews_appointmentId_appointments_id
  FOREIGN KEY (appointmentId) REFERENCES Appointments(id)
  ON DELETE CASCADE
  ON UPDATE CASCADE;

ALTER TABLE Reviews
  ADD CONSTRAINT fk_reviews_userId_users_id
  FOREIGN KEY (userId) REFERENCES Users(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

ALTER TABLE Reviews
  ADD CONSTRAINT fk_reviews_staffId_staffs_id
  FOREIGN KEY (staffId) REFERENCES Staffs(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

ALTER TABLE NewsletterSubscribes
  ADD CONSTRAINT fk_newslettersubscribes_userId_users_id
  FOREIGN KEY (userId) REFERENCES Users(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

ALTER TABLE AuditLogs
  ADD CONSTRAINT fk_auditlogs_actorUserId_users_id
  FOREIGN KEY (actorUserId) REFERENCES Users(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

DROP PROCEDURE IF EXISTS drop_foreign_keys_for_column;
DROP PROCEDURE IF EXISTS add_column_if_missing;
