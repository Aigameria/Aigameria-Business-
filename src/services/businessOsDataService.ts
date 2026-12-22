import {
  BUSINESS_OS_AS_OF,
  BUSINESS_OS_VERSION,
  INITIATIVE_RECORDS,
  PRODUCT_RECORDS,
  REVENUE_STREAM_RECORDS,
} from '../data/businessOS';
import {
  getBusinessDatabase,
  type BusinessCollection,
  type BusinessDatabase,
  type StoredRecord,
} from './businessDatabase';

export const LEGACY_INITIATIVES_KEY = 'aigameria.business-os.initiatives.v1';

export const BUSINESS_COLLECTIONS: {
  id: BusinessCollection;
  label: string;
  description: string;
  requiresApproval: boolean;
}[] = [
  { id: 'tasks', label: 'Tasks & initiatives', description: 'Owner, due horizon, dependency and progress records.', requiresApproval: false },
  { id: 'projects', label: 'Projects', description: 'Product, technology and operating projects.', requiresApproval: false },
  { id: 'contacts', label: 'Contacts', description: 'People and relationship history.', requiresApproval: false },
  { id: 'companies', label: 'Companies', description: 'Studios, publishers, platforms and organizations.', requiresApproval: false },
  { id: 'opportunities', label: 'Deal pipeline', description: 'Leads, opportunities, stages and expected value.', requiresApproval: false },
  { id: 'investors', label: 'Investors', description: 'Investor profiles, meetings and diligence references.', requiresApproval: true },
  { id: 'sponsors', label: 'Sponsors', description: 'Sponsor profiles and sponsorship workflows.', requiresApproval: true },
  { id: 'partners', label: 'Partners', description: 'Partner categories, agreements and status.', requiresApproval: false },
  { id: 'ledger', label: 'Financial ledger', description: 'Actual and budget entries; forecasts stay in the financial model.', requiresApproval: true },
  { id: 'budgets', label: 'Budgets', description: 'Approved budget envelopes by initiative and period.', requiresApproval: true },
  { id: 'approvals', label: 'Approvals', description: 'Human approval requests and decisions.', requiresApproval: true },
  { id: 'documents', label: 'Generated documents', description: 'Generated file metadata, timestamps and versions.', requiresApproval: false },
  { id: 'privacyRequests', label: 'Privacy requests', description: 'Export, deletion and consent requests.', requiresApproval: false },
  { id: 'legalDocuments', label: 'Legal documents', description: 'Contracts, policies and legal evidence references.', requiresApproval: false },
  { id: 'contracts', label: 'Contracts', description: 'Contract lifecycle and payment terms.', requiresApproval: true },
  { id: 'risks', label: 'Risk register', description: 'Legal and operating risks with owners and mitigations.', requiresApproval: false },
  { id: 'products', label: 'Products', description: 'Product readiness, owners and milestones.', requiresApproval: false },
  { id: 'revenueEngines', label: 'Revenue engines', description: 'Payer, pricing, validation and actual revenue records.', requiresApproval: false },
  { id: 'integrations', label: 'Integrations', description: 'Environment configuration and connection state.', requiresApproval: false },
  { id: 'agentRuns', label: 'Agent runs', description: 'Agent task generation and execution history.', requiresApproval: false },
  { id: 'auditLogs', label: 'Audit history', description: 'Immutable operational change history entries.', requiresApproval: false },
  { id: 'settings', label: 'Settings', description: 'Company profile and system metadata.', requiresApproval: true },
];

function readLegacy(raw?: string): { id: string; completed: boolean }[] {
  try {
    const source = raw ?? (typeof window !== 'undefined' ? window.localStorage.getItem(LEGACY_INITIATIVES_KEY) : null);
    if (!source) return [];
    const parsed = JSON.parse(source) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is { id: string; completed: boolean } => Boolean(item) && typeof item === 'object')
      .map((item) => ({ id: String((item as { id?: unknown }).id ?? ''), completed: Boolean((item as { completed?: unknown }).completed) }));
  } catch {
    return [];
  }
}

export async function migrateLegacyInitiatives(
  db: BusinessDatabase,
  rawLegacy?: string
): Promise<{ seeded: number; migratedCompletion: number }> {
  const existing = await db.list('tasks');
  if (existing.length > 0) return { seeded: 0, migratedCompletion: 0 };
  const legacy = new Map(readLegacy(rawLegacy).map((item) => [item.id, item.completed]));
  let migratedCompletion = 0;
  for (const initiative of INITIATIVE_RECORDS) {
    const completed = legacy.get(initiative.id) ?? initiative.completed;
    if (legacy.has(initiative.id)) migratedCompletion += 1;
    await db.save(
      'tasks',
      initiative.id,
      {
        ...initiative,
        completed,
        migratedFromLegacyLocalStorage: legacy.has(initiative.id),
        status: completed ? 'Completed' : initiative.status,
      },
      { actor: 'Business OS migration', note: 'Seeded task from the unified Business OS initiative register' }
    );
  }
  return { seeded: INITIATIVE_RECORDS.length, migratedCompletion };
}

export async function bootstrapBusinessOsData(db: BusinessDatabase = getBusinessDatabase()): Promise<{
  seededTasks: number;
  migratedCompletion: number;
  settingsCreated: boolean;
}> {
  const settings = await db.list('settings');
  let settingsCreated = false;
  if (!settings.some((item) => item.id === 'company-profile')) {
    await db.save(
      'settings',
      'company-profile',
      {
        name: 'AIGAMERIA',
        version: BUSINESS_OS_VERSION,
        asOf: BUSINESS_OS_AS_OF,
        positioning: 'Global Gaming Intelligence Company',
        economicPhilosophy: 'Free-to-User',
        longTermAmbition: 'Build the Intelligence Layer of the Global Gaming Industry',
        dataStatus: 'Unified snapshot from source business plan and registers',
        actualsStatus: 'Verified users, revenue actuals, repositories and signed pipeline: Not Connected',
        legalEntityStatus: 'Incorporation and IP chain evidence pending',
        updatedAt: BUSINESS_OS_AS_OF,
      },
      { actor: 'Business OS bootstrap', note: 'Initial Business OS company profile' }
    );
    settingsCreated = true;
  }

  const migration = await migrateLegacyInitiatives(db);

  for (const product of PRODUCT_RECORDS) {
    const existing = await db.get(product.id);
    if (!existing) {
      await db.save('products', product.id, { ...product }, { actor: 'Business OS bootstrap', note: 'Product readiness register from source audit' });
    }
  }
  for (const stream of REVENUE_STREAM_RECORDS) {
    const existing = await db.get(stream.id);
    if (!existing) {
      await db.save('revenueEngines', stream.id, { ...stream }, { actor: 'Business OS bootstrap', note: 'Revenue engine register; no actual revenue asserted' });
    }
  }

  const env = readIntegrationEnvironment();
  for (const integration of env) {
    const existing = await db.get(integration.id);
    if (!existing) {
      await db.save(
        'integrations',
        integration.id,
        { ...integration },
        { actor: 'Business OS bootstrap', note: 'Integration state initialized; external connection not simulated' }
      );
    }
  }

  return { seededTasks: migration.seeded, migratedCompletion: migration.migratedCompletion, settingsCreated };
}

export interface IntegrationEnvironmentRecord {
  id: string;
  name: string;
  envVar: string;
  configured: boolean;
  status: 'Configured — not verified' | 'Disconnected';
  note: string;
}

export function readIntegrationEnvironment(): IntegrationEnvironmentRecord[] {
  const env = (import.meta.env ?? {}) as Record<string, string | undefined>;
  return [
    {
      id: 'INTEGRATION-GITHUB',
      name: 'GitHub repository metadata',
      envVar: 'VITE_GITHUB_REPO',
      configured: Boolean(env.VITE_GITHUB_REPO),
      status: env.VITE_GITHUB_REPO ? 'Configured — not verified' : 'Disconnected',
      note: 'Public repository name only; never put a GitHub token in a Vite-exposed variable.',
    },
    {
      id: 'INTEGRATION-ANALYTICS',
      name: 'AIGAMERIA analytics',
      envVar: 'VITE_ANALYTICS_ENDPOINT',
      configured: Boolean(env.VITE_ANALYTICS_ENDPOINT),
      status: env.VITE_ANALYTICS_ENDPOINT ? 'Configured — not verified' : 'Disconnected',
      note: 'Disconnected means no verified events; the app does not simulate users or activity.',
    },
    {
      id: 'INTEGRATION-CRM',
      name: 'CRM / pipeline system',
      envVar: 'VITE_CRM_ENDPOINT',
      configured: Boolean(env.VITE_CRM_ENDPOINT),
      status: env.VITE_CRM_ENDPOINT ? 'Configured — not verified' : 'Disconnected',
      note: 'No CRM records are imported until a real endpoint and credentials are configured by the operator.',
    },
    {
      id: 'INTEGRATION-BILLING',
      name: 'Revenue / payment system',
      envVar: 'VITE_BILLING_ENDPOINT',
      configured: Boolean(env.VITE_BILLING_ENDPOINT),
      status: env.VITE_BILLING_ENDPOINT ? 'Configured — not verified' : 'Disconnected',
      note: 'Forecast revenue is not inserted into the ledger as actual cash.',
    },
    {
      id: 'INTEGRATION-PARTNER',
      name: 'Partner / sponsor portal',
      envVar: 'VITE_PARTNER_ENDPOINT',
      configured: Boolean(env.VITE_PARTNER_ENDPOINT),
      status: env.VITE_PARTNER_ENDPOINT ? 'Configured — not verified' : 'Disconnected',
      note: 'No partner or sponsor is shown as signed without a real record.',
    },
  ];
}

export async function exportCollectionAsJson(
  db: BusinessDatabase,
  collection: BusinessCollection
): Promise<Blob> {
  const records = await db.list(collection);
  const payload = {
    format: 'aigameria-business-os-collection',
    collection,
    exportedAt: new Date().toISOString(),
    count: records.length,
    records: records.map((record) => ({ id: record.id, ...record.data })),
  };
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
}

export async function removeAllUserRecords(
  db: BusinessDatabase,
  actor: string
): Promise<{ cleared: number }> {
  const collections: BusinessCollection[] = [
    'contacts',
    'companies',
    'opportunities',
    'investors',
    'sponsors',
    'partners',
    'ledger',
    'budgets',
    'approvals',
    'documents',
    'privacyRequests',
    'legalDocuments',
    'contracts',
    'risks',
    'agentRuns',
  ];
  let cleared = 0;
  for (const collection of collections) {
    cleared += await db.clearCollection(collection, { actor, note: 'Destructive reset requested by user' });
  }
  return { cleared };
}

export type { StoredRecord };
