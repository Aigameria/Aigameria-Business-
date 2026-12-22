import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESS_DOCUMENT_CATALOG,
  buildDocumentContent,
  generateBusinessDocument,
} from './documentGenerator';
import { buildBusinessOsSnapshot } from '../data/businessOS';
import { buildExecutiveBrief } from '../utils/executiveIntelligence';

const now = '2026-12-22T12:00:00.000Z';

test('15 formal document definitions cover the required deliverables with unique IDs and formats', () => {
  assert.equal(BUSINESS_DOCUMENT_CATALOG.length, 15);
  assert.equal(new Set(BUSINESS_DOCUMENT_CATALOG.map((doc) => doc.id)).size, 15);
  assert.equal(BUSINESS_DOCUMENT_CATALOG.filter((doc) => doc.format === 'DOCX').length, 10);
  assert.equal(BUSINESS_DOCUMENT_CATALOG.filter((doc) => doc.format === 'PDF').length, 2);
  assert.equal(BUSINESS_DOCUMENT_CATALOG.filter((doc) => doc.format === 'XLSX').length, 3);
  assert.ok(BUSINESS_DOCUMENT_CATALOG.some((doc) => doc.id === 'executive-summary'));
  assert.ok(BUSINESS_DOCUMENT_CATALOG.some((doc) => doc.id === 'financial-model'));
  assert.ok(BUSINESS_DOCUMENT_CATALOG.some((doc) => doc.id === 'legal-risk-register'));
});

test('document content is generated from the unified snapshot and preserves evidence warnings', () => {
  const snapshot = buildBusinessOsSnapshot();
  const brief = buildExecutiveBrief(snapshot);
  const content = buildDocumentContent('executive-summary', snapshot, brief, now);
  assert.equal(content.title, 'Executive Summary');
  assert.equal(content.generatedAt, now);
  assert.equal(content.asOf, snapshot.asOf);
  assert.ok(content.sections.length >= 3);
  const serialized = JSON.stringify(content);
  assert.ok(serialized.includes('Verified active users: Not Connected'));
  assert.ok(serialized.includes('$20.96M') || serialized.includes('Base Case'));
  assert.ok(serialized.includes('Not a statistically validated prediction') || serialized.includes('evidence'));
  assert.throws(() => buildDocumentContent('missing-document', snapshot, brief, now), /Unknown business document/);
});

test('all 15 formal documents generate valid DOCX, PDF and XLSX binary blobs', async () => {
  const snapshot = buildBusinessOsSnapshot();
  const generated = [];
  for (const definition of BUSINESS_DOCUMENT_CATALOG) {
    const document = await generateBusinessDocument(definition.id, snapshot, now);
    generated.push(document);
    assert.equal(document.format, definition.format);
    assert.ok(document.blob.size > 500, `${definition.id} should have substantive content`);
    assert.ok(document.filename.includes('AIGAMERIA_'));
    assert.equal(document.asOf, snapshot.asOf);
    assert.equal(document.generatedAt, now);
    const bytes = new Uint8Array(await document.blob.arrayBuffer());
    if (definition.format === 'PDF') {
      assert.equal(String.fromCharCode(...bytes.slice(0, 4)), '%PDF');
    } else {
      assert.equal(bytes[0], 0x50);
      assert.equal(bytes[1], 0x4b);
    }
  }
  assert.equal(generated.length, 15);
});
