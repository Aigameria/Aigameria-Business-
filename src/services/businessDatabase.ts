export const BUSINESS_DATABASE_NAME = 'aigameria-business-os';
export const BUSINESS_DATABASE_VERSION = 1;

export type BusinessCollection =
  | 'settings'
  | 'projects'
  | 'tasks'
  | 'contacts'
  | 'companies'
  | 'opportunities'
  | 'investors'
  | 'sponsors'
  | 'partners'
  | 'ledger'
  | 'budgets'
  | 'approvals'
  | 'auditLogs'
  | 'documents'
  | 'privacyRequests'
  | 'legalDocuments'
  | 'contracts'
  | 'risks'
  | 'products'
  | 'revenueEngines'
  | 'integrations'
  | 'agentRuns';

export interface StoredRecord<T = Record<string, unknown>> {
  id: string;
  collection: BusinessCollection;
  data: T;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface AuditEntry {
  id: string;
  action: 'create' | 'update' | 'delete' | 'import' | 'restore' | 'migration';
  entityCollection: BusinessCollection;
  entityId: string;
  actor: string;
  timestamp: string;
  changedFields: string[];
  previousVersion: number | null;
  note?: string;
}

export interface BackupEnvelope {
  format: 'aigameria-business-os-backup';
  version: number;
  exportedAt: string;
  collections: BusinessCollection[];
  records: StoredRecord[];
}

export interface SaveContext {
  actor?: string;
  note?: string;
  skipAudit?: boolean;
}

export interface StorageAdapter {
  getAll(): Promise<StoredRecord[]>;
  put(record: StoredRecord): Promise<void>;
  delete(id: string): Promise<void>;
  clear(): Promise<void>;
}

export class MemoryStorageAdapter implements StorageAdapter {
  private records = new Map<string, StoredRecord>();

  async getAll(): Promise<StoredRecord[]> {
    return Array.from(this.records.values()).map((record) => ({
      ...record,
      data: JSON.parse(JSON.stringify(record.data)) as Record<string, unknown>,
    }));
  }

  async put(record: StoredRecord): Promise<void> {
    this.records.set(record.id, {
      ...record,
      data: JSON.parse(JSON.stringify(record.data)) as Record<string, unknown>,
    });
  }

  async delete(id: string): Promise<void> {
    this.records.delete(id);
  }

  async clear(): Promise<void> {
    this.records.clear();
  }
}

export class IndexedDbStorageAdapter implements StorageAdapter {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private open(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(BUSINESS_DATABASE_NAME, BUSINESS_DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('records')) {
          const store = db.createObjectStore('records', { keyPath: 'id' });
          store.createIndex('collection', 'collection', { unique: false });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
    });
    return this.dbPromise;
  }

  private async transaction<T>(
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('records', mode);
      const request = operation(tx.objectStore('records'));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('IndexedDB operation failed'));
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
    });
  }

  async getAll(): Promise<StoredRecord[]> {
    return this.transaction('readonly', (store) => store.getAll() as IDBRequest<StoredRecord[]>);
  }

  async put(record: StoredRecord): Promise<void> {
    await this.transaction('readwrite', (store) => store.put(record) as IDBRequest<IDBValidKey>);
  }

  async delete(id: string): Promise<void> {
    await this.transaction('readwrite', (store) => store.delete(id) as IDBRequest<undefined>);
  }

  async clear(): Promise<void> {
    await this.transaction('readwrite', (store) => store.clear() as IDBRequest<undefined>);
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  private key = 'aigameria.business-os.database.v1';

  private read(): Record<string, StoredRecord> {
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as unknown;
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, StoredRecord>) : {};
    } catch {
      return {};
    }
  }

  private write(records: Record<string, StoredRecord>): void {
    window.localStorage.setItem(this.key, JSON.stringify(records));
  }

  async getAll(): Promise<StoredRecord[]> {
    return Object.values(this.read());
  }

  async put(record: StoredRecord): Promise<void> {
    const records = this.read();
    records[record.id] = record;
    this.write(records);
  }

  async delete(id: string): Promise<void> {
    const records = this.read();
    delete records[id];
    this.write(records);
  }

  async clear(): Promise<void> {
    this.write({});
  }
}

export function createBrowserStorageAdapter(): StorageAdapter {
  if (typeof window === 'undefined') return new MemoryStorageAdapter();
  if ('indexedDB' in window) {
    try {
      // IndexedDB is preferred; factory methods fall back only if construction fails.
      return new IndexedDbStorageAdapter();
    } catch {
      // continue to localStorage fallback
    }
  }
  try {
    window.localStorage.setItem('aigameria.storage.probe', '1');
    window.localStorage.removeItem('aigameria.storage.probe');
    return new LocalStorageAdapter();
  } catch {
    return new MemoryStorageAdapter();
  }
}

export type RecordData = Record<string, unknown>;

export class BusinessDatabase {
  constructor(
    private readonly adapter: StorageAdapter,
    private readonly options: { now?: () => string; idFactory?: () => string } = {}
  ) {}

  private now(): string {
    return (this.options.now ?? (() => new Date().toISOString()))();
  }

  private newId(prefix: string): string {
    if (this.options.idFactory) return `${prefix}-${this.options.idFactory()}`;
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return `${prefix}-${crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private auditEntry(
    action: AuditEntry['action'],
    collection: BusinessCollection,
    entityId: string,
    actor: string,
    changedFields: string[],
    previousVersion: number | null,
    note?: string
  ): StoredRecord<AuditEntry> {
    const timestamp = this.now();
    const data: AuditEntry = {
      id: this.newId('audit'),
      action,
      entityCollection: collection,
      entityId,
      actor: actor || 'Local user',
      timestamp,
      changedFields,
      previousVersion,
      note,
    };
    return {
      id: data.id,
      collection: 'auditLogs',
      data,
      createdAt: timestamp,
      updatedAt: timestamp,
      version: 1,
    };
  }

  async list<T = RecordData>(collection: BusinessCollection): Promise<StoredRecord<T>[]> {
    const all = await this.adapter.getAll();
    return all
      .filter((record) => record.collection === collection)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) as StoredRecord<T>[];
  }

  async get<T = RecordData>(id: string): Promise<StoredRecord<T> | null> {
    const all = await this.adapter.getAll();
    return (all.find((record) => record.id === id) as StoredRecord<T> | undefined) ?? null;
  }

  async save<T extends object>(
    collection: BusinessCollection,
    id: string,
    data: T,
    context: SaveContext = {}
  ): Promise<StoredRecord<T>> {
    if (!id.trim()) throw new Error('Record ID is required');
    const existing = await this.get<T>(id);
    if (existing && existing.collection !== collection) {
      throw new Error(`Record ${id} belongs to ${existing.collection}, not ${collection}`);
    }
    const timestamp = this.now();
    const record: StoredRecord<T> = {
      id,
      collection,
      data,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
      version: (existing?.version ?? 0) + 1,
    };
    await this.adapter.put(record as StoredRecord);
    if (!context.skipAudit && collection !== 'auditLogs') {
      const changedFields = Array.from(
        new Set([...Object.keys(existing?.data ?? {}), ...Object.keys(data)])
      ).filter(
        (key) =>
          JSON.stringify((existing?.data as Record<string, unknown> | undefined)?.[key]) !==
          JSON.stringify((data as Record<string, unknown>)[key])
      );
      const audit = this.auditEntry(
        existing ? 'update' : 'create',
        collection,
        id,
        context.actor ?? 'Local user',
        changedFields,
        existing?.version ?? null,
        context.note
      );
      await this.adapter.put(audit as unknown as StoredRecord);
    }
    return record;
  }

  async remove(id: string, context: SaveContext = {}): Promise<boolean> {
    const existing = await this.get(id);
    if (!existing) return false;
    await this.adapter.delete(id);
    if (!context.skipAudit && existing.collection !== 'auditLogs') {
      const audit = this.auditEntry(
        'delete',
        existing.collection,
        id,
        context.actor ?? 'Local user',
        Object.keys(existing.data),
        existing.version,
        context.note
      );
      await this.adapter.put(audit as unknown as StoredRecord);
    }
    return true;
  }

  async exportBackup(): Promise<BackupEnvelope> {
    const records = await this.adapter.getAll();
    const collections = Array.from(new Set(records.map((record) => record.collection)));
    return {
      format: 'aigameria-business-os-backup',
      version: BUSINESS_DATABASE_VERSION,
      exportedAt: this.now(),
      collections: collections.sort(),
      records,
    };
  }

  async restoreBackup(
    backup: BackupEnvelope,
    context: SaveContext = {}
  ): Promise<{ restored: number }> {
    if (
      !backup ||
      backup.format !== 'aigameria-business-os-backup' ||
      !Array.isArray(backup.records)
    ) {
      throw new Error('Invalid AIGAMERIA Business OS backup envelope');
    }
    let restored = 0;
    for (const record of backup.records) {
      if (!record || typeof record.id !== 'string' || typeof record.collection !== 'string') {
        throw new Error('Backup contains an invalid record');
      }
      await this.adapter.put(record);
      restored += 1;
    }
    const audit = this.auditEntry(
      'restore',
      'settings',
      'backup',
      context.actor ?? 'Local user',
      ['records'],
      null,
      `Restored ${restored} records from backup exported ${backup.exportedAt}`
    );
    await this.adapter.put(audit as unknown as StoredRecord);
    return { restored };
  }

  async importRecords<T extends RecordData>(
    collection: BusinessCollection,
    records: T[],
    mode: 'merge' | 'replace',
    context: SaveContext = {}
  ): Promise<{ imported: number; replaced: boolean }> {
    if (!Array.isArray(records)) throw new Error('Import payload must be an array');
    const seen = new Set<string>();
    for (const data of records) {
      const id = typeof data.id === 'string' ? data.id : '';
      if (!id) throw new Error('Every imported record requires a string id');
      if (seen.has(id)) throw new Error(`Duplicate import id: ${id}`);
      seen.add(id);
    }
    if (mode === 'replace') {
      const existing = await this.list(collection);
      for (const record of existing) await this.adapter.delete(record.id);
    }
    let imported = 0;
    for (const data of records) {
      const id = typeof data.id === 'string' ? data.id : '';
      await this.save(collection, id, data, {
        actor: context.actor ?? 'Data import',
        note: context.note ?? `Imported into ${collection} (${mode})`,
      });
      imported += 1;
    }
    return { imported, replaced: mode === 'replace' };
  }

  async clearCollection(collection: BusinessCollection, context: SaveContext = {}): Promise<number> {
    const existing = await this.list(collection);
    for (const record of existing) {
      await this.adapter.delete(record.id);
    }
    if (collection !== 'auditLogs') {
      const audit = this.auditEntry(
        'delete',
        collection,
        '*',
        context.actor ?? 'Local user',
        ['all records'],
        null,
        `Cleared ${existing.length} records`
      );
      await this.adapter.put(audit as unknown as StoredRecord);
    }
    return existing.length;
  }
}

let browserDatabase: BusinessDatabase | null = null;

export function getBusinessDatabase(): BusinessDatabase {
  if (!browserDatabase) browserDatabase = new BusinessDatabase(createBrowserStorageAdapter());
  return browserDatabase;
}

export function resetBrowserDatabaseForTests(): void {
  browserDatabase = null;
}
