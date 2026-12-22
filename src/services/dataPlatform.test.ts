import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BusinessDatabase,
  MemoryStorageAdapter,
  type BackupEnvelope,
} from './businessDatabase';
import {
  csvToRecords,
  findDuplicateIds,
  parseJsonRecords,
  recordsToCsv,
  validateImportRecords,
} from './dataPortability';
import {
  LEGACY_INITIATIVES_KEY,
  bootstrapBusinessOsData,
  exportCollectionAsJson,
  migrateLegacyInitiatives,
} from './businessOsDataService';

function createDb() {
  let tick = 0;
  let id = 0;
  return new BusinessDatabase(new MemoryStorageAdapter(), {
    now: () => `2026-12-22T00:00:${String(tick++).padStart(2, '0')}.000Z`,
    idFactory: () => `test-${++id}`,
  });
}

test('database persists CRUD, versions, audit history and backup/restore', async () => {
  const db = createDb();
  const first = await db.save('contacts', 'CONTACT-1', { id: 'CONTACT-1', name: 'Ada', stage: 'Lead' });
  assert.equal(first.version, 1);
  const second = await db.save('contacts', 'CONTACT-1', { id: 'CONTACT-1', name: 'Ada', stage: 'Qualified' });
  assert.equal(second.version, 2);
  assert.equal(second.createdAt, first.createdAt);
  assert.ok(second.updatedAt > first.updatedAt);

  const audit = await db.list('auditLogs');
  assert.equal(audit.length, 2);
  assert.equal(audit[0].data.action, 'update');
  assert.ok((audit[0].data.changedFields as string[]).includes('stage'));
  assert.equal(audit[1].data.action, 'create');

  const backup = await db.exportBackup();
  assert.equal(backup.format, 'aigameria-business-os-backup');
  assert.equal(backup.records.length, 3);
  const restoredDb = new BusinessDatabase(new MemoryStorageAdapter());
  const restored = await restoredDb.restoreBackup(backup);
  assert.equal(restored.restored, 3);
  const restoredContacts = await restoredDb.list('contacts');
  assert.equal(restoredContacts.length, 1);
  assert.equal(restoredContacts[0].data.stage, 'Qualified');
  const restoredAudit = await restoredDb.list('auditLogs');
  assert.equal(restoredAudit.length, 3);
  assert.equal(restoredAudit[0].data.action, 'restore');

  assert.equal(await db.remove('CONTACT-1'), true);
  assert.equal(await db.get('CONTACT-1'), null);
  const afterDelete = await db.list('auditLogs');
  assert.equal(afterDelete[0].data.action, 'delete');
});

test('CSV and JSON import/export handle quoting, validation and duplicate detection', () => {
  const records = [
    { id: 'C-1', name: 'A "quoted", name', notes: 'line one\nline two', active: true },
    { id: 'C-2', name: 'Studio, Ltd', notes: 'plain', active: false },
  ];
  const csv = recordsToCsv(records);
  const parsed = csvToRecords(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].name, 'A "quoted", name');
  assert.equal(parsed[0].notes, 'line one\nline two');
  assert.equal(parsed[1].name, 'Studio, Ltd');
  assert.equal(parsed[0].active, 'true');

  const jsonRecords = parseJsonRecords(JSON.stringify({ records }));
  assert.equal(jsonRecords.length, 2);
  assert.throws(() => parseJsonRecords('not-json'), /JSON/);
  assert.throws(() => csvToRecords('id,name\nC-1,Ada,extra'), /columns/);

  const duplicates = findDuplicateIds([{ id: 'A' }, { id: 'B' }, { id: 'A' }]);
  assert.deepEqual(duplicates, ['A']);
  const validation = validateImportRecords(
    [{ id: 'A', name: 'Ada' }, { id: 'A', name: '' }],
    ['name']
  );
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((error) => error.includes('Duplicate')));
  assert.ok(validation.errors.some((error) => error.includes('required field')));
});

test('database import is atomic on duplicate IDs and supports replace mode', async () => {
  const db = createDb();
  await db.save('companies', 'CO-1', { id: 'CO-1', name: 'Old' });
  const replaced = await db.importRecords(
    'companies',
    [
      { id: 'CO-2', name: 'New studio' },
      { id: 'CO-3', name: 'Second studio' },
    ],
    'replace'
  );
  assert.equal(replaced.imported, 2);
  assert.equal(replaced.replaced, true);
  const companies = await db.list('companies');
  assert.deepEqual(companies.map((record) => record.id).sort(), ['CO-2', 'CO-3']);

  await assert.rejects(
    () =>
      db.importRecords(
        'contacts',
        [
          { id: 'DUP', name: 'One' },
          { id: 'DUP', name: 'Two' },
        ],
        'merge'
      ),
    /Duplicate import id/
  );
  assert.equal((await db.list('contacts')).length, 0);
});

test('legacy local-storage completion migrates into seeded tasks and bootstrap is idempotent', async () => {
  const db = createDb();
  const legacy = JSON.stringify([{ id: 'INIT-01', completed: true }]);
  const migration = await migrateLegacyInitiatives(db, legacy);
  assert.equal(migration.seeded, 8);
  assert.equal(migration.migratedCompletion, 1);
  const tasks = await db.list('tasks');
  assert.equal(tasks.length, 8);
  const first = tasks.find((record) => record.id === 'INIT-01');
  assert.ok(first);
  assert.equal(first.data.completed, true);
  assert.equal(first.data.migratedFromLegacyLocalStorage, true);

  const boot = await bootstrapBusinessOsData(db);
  assert.equal(boot.settingsCreated, true);
  assert.equal(boot.seededTasks, 0);
  assert.equal((await db.list('tasks')).length, 8);
  assert.equal((await db.list('products')).length, 12);
  assert.equal((await db.list('revenueEngines')).length, 12);
  assert.equal((await db.list('integrations')).length, 5);
  const secondBoot = await bootstrapBusinessOsData(db);
  assert.equal(secondBoot.settingsCreated, false);
  assert.equal((await db.list('products')).length, 12);

  const blob = await exportCollectionAsJson(db, 'tasks');
  const payload = JSON.parse(await blob.text()) as { collection: string; count: number };
  assert.equal(payload.collection, 'tasks');
  assert.equal(payload.count, 8);
  assert.equal(LEGACY_INITIATIVES_KEY, 'aigameria.business-os.initiatives.v1');

  const backup: BackupEnvelope = await db.exportBackup();
  assert.ok(backup.records.length > 20);
});
