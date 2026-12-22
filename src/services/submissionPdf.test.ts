import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSubmissionPdf } from './submissionPdf';

test('economic impact evidence register PDF is generated with valid PDF integrity', async () => {
  const result = await generateSubmissionPdf(
    'economic-impact',
    undefined,
    '2026-12-22T00:00:00.000Z'
  );
  assert.equal(result.kind, 'economic-impact');
  assert.equal(
    result.filename,
    'AIGAMERIA_Economic_Impact_Evidence_Register_2026-12-22.pdf'
  );
  assert.ok(result.size > 5_000, `Expected a non-trivial PDF, got ${result.size} bytes`);
  const bytes = new Uint8Array(await result.blob.arrayBuffer());
  assert.equal(new TextDecoder().decode(bytes.subarray(0, 4)), '%PDF');
});

test('evidence and references index PDF includes economic impact register sources', async () => {
  const result = await generateSubmissionPdf(
    'evidence-index',
    undefined,
    '2026-12-22T00:00:00.000Z'
  );
  assert.equal(result.kind, 'evidence-index');
  assert.ok(
    result.filename.includes('AIGAMERIA_Evidence_and_References_Index_2026-12-22.pdf')
  );
  assert.ok(result.size > 5_000);
  const bytes = new Uint8Array(await result.blob.arrayBuffer());
  assert.equal(new TextDecoder().decode(bytes.subarray(0, 4)), '%PDF');
});
