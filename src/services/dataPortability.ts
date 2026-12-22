export function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  const text = typeof value === 'string' ? value : typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function recordsToCsv(records: Record<string, unknown>[]): string {
  if (records.length === 0) return '';
  const headers = Array.from(
    new Set(records.flatMap((record) => Object.keys(record)))
  );
  const lines = [headers.map(escapeCsvValue).join(',')];
  for (const record of records) {
    lines.push(headers.map((header) => escapeCsvValue(record[header])).join(','));
  }
  return lines.join('\r\n');
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const input = text.replace(/^\uFEFF/, '');
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[index + 1] === '\n') index += 1;
      row.push(cell);
      cell = '';
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
    } else {
      cell += char;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((value) => value.length > 0)) rows.push(row);
  }
  return rows;
}

export function csvToRecords(text: string): Record<string, string>[] {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];
  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => !header)) throw new Error('CSV header contains an empty column');
  if (new Set(headers).size !== headers.length) throw new Error('CSV header contains duplicate columns');
  return rows.slice(1).map((row, rowIndex) => {
    if (row.length !== headers.length) {
      throw new Error(`CSV row ${rowIndex + 2} has ${row.length} columns; expected ${headers.length}`);
    }
    return headers.reduce<Record<string, string>>((record, header, index) => {
      record[header] = row[index];
      return record;
    }, {});
  });
}

export function parseJsonRecords(text: string): Record<string, unknown>[] {
  const parsed = JSON.parse(text) as unknown;
  if (Array.isArray(parsed)) {
    return parsed.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object');
  }
  if (parsed && typeof parsed === 'object') {
    const envelope = parsed as { records?: unknown };
    if (Array.isArray(envelope.records)) {
      return envelope.records.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object');
    }
  }
  throw new Error('JSON import must be an array of records or an object with a records array');
}

export function findDuplicateIds(records: { id?: unknown }[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const record of records) {
    if (typeof record.id !== 'string' || !record.id.trim()) continue;
    if (seen.has(record.id)) duplicates.add(record.id);
    seen.add(record.id);
  }
  return Array.from(duplicates).sort();
}

export interface ImportValidationResult {
  valid: boolean;
  records: Record<string, unknown>[];
  errors: string[];
  duplicates: string[];
}

export function validateImportRecords(
  records: Record<string, unknown>[],
  requiredFields: string[]
): ImportValidationResult {
  const errors: string[] = [];
  const duplicates = findDuplicateIds(records);
  if (duplicates.length > 0) errors.push(`Duplicate record IDs: ${duplicates.join(', ')}`);
  records.forEach((record, index) => {
    if (typeof record.id !== 'string' || !record.id.trim()) {
      errors.push(`Record ${index + 1} is missing a string id`);
    }
    for (const field of requiredFields) {
      if (!(field in record) || record[field] === undefined || record[field] === null || record[field] === '') {
        errors.push(`Record ${index + 1} is missing required field "${field}"`);
      }
    }
  });
  return { valid: errors.length === 0, records, errors, duplicates };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_500);
}
