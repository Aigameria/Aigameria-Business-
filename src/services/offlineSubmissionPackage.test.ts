import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  ECONOMIC_IMPACT_CATEGORIES,
  ECONOMIC_IMPACT_EVIDENCE,
  formatEconomicMoney,
} from '../data/economicImpactEvidence';
import { STARTUP_VISA_PROFILES } from '../data/startupVisaProfiles';
import { runAllScenarios } from '../model/financialModel';
import {
  buildOfflineSubmissionPackage,
  buildStandaloneSubmissionHtml,
} from './offlineSubmissionPackage';

const generatedAt = '2026-12-22T00:00:00.000Z';

const sha256 = (bytes: Uint8Array) =>
  createHash('sha256').update(Buffer.from(bytes)).digest('hex');

const countMatches = (text: string, pattern: RegExp) =>
  [...text.matchAll(pattern)].length;

test('standalone HTML includes all dossier content, internal links and no external runtime dependencies', () => {
  const html = buildStandaloneSubmissionHtml(generatedAt);
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('<html lang="en" dir="ltr">'));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.equal(countMatches(html, /data-chapter="\d+"/g), 22);
  for (let chapter = 1; chapter <= 22; chapter += 1) {
    assert.ok(html.includes(`id="chapter-${chapter}"`), `Chapter ${chapter} should be present`);
  }
  assert.equal(countMatches(html, /data-visa-profile="/g), 6);
  for (const profile of STARTUP_VISA_PROFILES) {
    assert.ok(html.includes(`data-visa-profile="${profile.id}"`), `Visa profile ${profile.id} should be present`);
    assert.ok(html.includes(`id="visa-${profile.id}"`));
  }
  assert.equal(countMatches(html, /data-economic-evidence="/g), 30);
  assert.equal(ECONOMIC_IMPACT_EVIDENCE.length, 30);
  for (const item of ECONOMIC_IMPACT_EVIDENCE) {
    assert.ok(html.includes(`data-economic-evidence="${item.id}"`), `${item.id} should be present`);
    if (item.financialValue) {
      assert.ok(html.includes(formatEconomicMoney(item.financialValue)), `${item.id} financial value should match source`);
    }
  }
  assert.equal(countMatches(html, /class="economic-category-card"/g), 12);
  assert.equal(ECONOMIC_IMPACT_CATEGORIES.length, 12);
  for (const category of ECONOMIC_IMPACT_CATEGORIES) {
    assert.ok(html.includes(category), `Category should be present: ${category}`);
  }
  assert.equal(countMatches(html, /class="economic-missing-warning"/g), 12);
  assert.ok(html.includes('>Validation<'));
  assert.ok(html.includes('0 issues'));
  assert.ok(html.includes('Actual verified contribution'));
  assert.ok(html.includes('GBP 250,000'));
  assert.ok(html.includes('data-chart="financial-trajectory"'));
  assert.ok(html.includes('class="diagram-figure"'));
  assert.ok(html.includes('@media print'));
  assert.ok(html.includes('@page'));
  assert.ok(html.includes('break-before:page'));
  assert.ok(html.includes('[dir="rtl"]'));
  assert.ok(html.includes('£250,000'));
  assert.ok(html.includes('€423.00'));

  // Financial table figures match the source financial model.
  const base = runAllScenarios().base;
  const expected2031 = `USD ${Math.round(base.annual[4].recognizedRevenue).toLocaleString('en-US')}`;
  const expected2037 = `USD ${Math.round(base.annual[10].recognizedRevenue).toLocaleString('en-US')}`;
  assert.ok(html.includes(expected2031));
  assert.ok(html.includes(expected2037));

  // Every internal anchor resolves to an existing id.
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]));
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  assert.ok(anchors.length >= 30);
  for (const anchor of anchors) {
    assert.ok(ids.has(anchor), `Internal link target should exist: #${anchor}`);
  }
  for (let chapter = 1; chapter <= 22; chapter += 1) {
    assert.ok(anchors.includes(`chapter-${chapter}`));
  }
  assert.ok(anchors.includes('economic-impact-register'));
  assert.ok(anchors.includes('financial-model'));
  assert.ok(anchors.includes('visa-profiles'));
  assert.ok(anchors.includes('references'));

  // No external runtime dependencies: links are citations, not loaded assets.
  assert.equal(countMatches(html, /<script\s+src=/g), 0);
  assert.equal(countMatches(html, /<link\s+rel="stylesheet"/g), 0);
  assert.equal(countMatches(html, /@import/g), 0);
  assert.equal(countMatches(html, /url\(https?:/g), 0);
  assert.equal(countMatches(html, /<img\b/g), 0);
  assert.equal(countMatches(html, /@font-face/g), 0);
  assert.equal(countMatches(html, /fetch\(/g), 0);
  assert.equal(countMatches(html, /XMLHttpRequest/g), 0);
  assert.equal(countMatches(html, /WebSocket/g), 0);
  assert.ok(html.includes('<style>'));
  assert.ok(html.includes('<script>'));
});

test('offline package contains HTML, all PDFs, evidence index, manifest, checksums and README with valid hashes', async () => {
  const pkg = await buildOfflineSubmissionPackage(generatedAt);
  assert.equal(pkg.stamp, '2026-12-22');
  assert.equal(pkg.packageFileName, 'AIGAMERIA_Offline_Submission_Package_2026-12-22.zip');
  assert.equal(pkg.htmlFileName, 'AIGAMERIA_Offline_Submission_Dossier_2026-12-22.html');
  assert.equal(pkg.files.length, 15);
  assert.equal(pkg.manifest.files.length, 13);
  assert.equal(pkg.manifest.pdfCount, 10);
  assert.equal(pkg.manifest.chapters, 22);
  assert.equal(pkg.manifest.visaProfiles, 6);
  assert.equal(pkg.manifest.economicEvidence, 30);
  assert.equal(pkg.manifest.economicCategories, 12);
  assert.equal(pkg.manifest.references, 12);
  assert.equal(pkg.manifest.evidenceRegister, 14);
  assert.equal(pkg.manifest.missingInformation, 9);
  assert.equal(pkg.manifest.offlineHtmlFile, pkg.htmlFileName);
  assert.equal(pkg.blob.type, 'application/zip');
  assert.equal(Buffer.from(pkg.zip.subarray(0, 4)).toString('latin1'), 'PK\u0003\u0004');

  const packageByPath = new Map(pkg.files.map((file) => [file.path, file]));
  for (const file of pkg.files) {
    assert.equal(file.sha256, sha256(file.bytes), `${file.path} hash should match bytes`);
    assert.equal(file.size, file.bytes.byteLength);
    assert.ok(
      Buffer.from(pkg.zip).includes(Buffer.from(file.path)),
      `ZIP should contain ${file.path}`
    );
  }

  assert.ok(packageByPath.has(pkg.htmlFileName));
  assert.ok(packageByPath.has('evidence/evidence_index.json'));
  assert.ok(packageByPath.has('README.md'));
  assert.ok(packageByPath.has('manifest.json'));
  assert.ok(packageByPath.has('SHA256SUMS.txt'));
  const pdfFiles = pkg.files.filter((file) => file.path.startsWith('pdfs/'));
  assert.equal(pdfFiles.length, 10);
  assert.ok(pdfFiles.some((file) => file.path.includes('Full_Business_Plan_Submission')));
  assert.ok(pdfFiles.some((file) => file.path.includes('Executive_Summary_Submission')));
  assert.ok(pdfFiles.some((file) => file.path.includes('Evidence_and_References_Index')));
  assert.ok(pdfFiles.some((file) => file.path.includes('Economic_Impact_Evidence_Register')));
  for (const profile of STARTUP_VISA_PROFILES) {
    assert.ok(
      pdfFiles.some((file) => file.path.includes(`Startup_Visa_Annex_${profile.id}_`)),
      `Visa annex PDF for ${profile.id} should exist`
    );
  }

  const manifestActual = JSON.parse(pkg.manifestJson);
  assert.equal(manifestActual.packageVersion, '1.0.0');
  assert.equal(manifestActual.generatedAt, generatedAt);
  assert.equal(manifestActual.files.length, 13);
  for (const entry of manifestActual.files) {
    const actual = packageByPath.get(entry.path);
    assert.ok(actual, `Manifest file should exist: ${entry.path}`);
    assert.equal(entry.sha256, actual.sha256);
    assert.equal(entry.size, actual.size);
    assert.equal(entry.sha256, sha256(actual.bytes));
  }

  const sumLines = pkg.sha256Sums.trim().split('\n');
  assert.equal(sumLines.length, 14);
  for (const line of sumLines) {
    const match = /^([0-9a-f]{64})  (.+)$/.exec(line);
    assert.ok(match, `Checksum line format: ${line}`);
    const actual = packageByPath.get(match[2]);
    assert.ok(actual, `Checksum file should exist: ${match[2]}`);
    assert.equal(match[1], actual.sha256);
  }
  assert.ok(sumLines.some((line) => line.endsWith('  manifest.json')));
  assert.ok(!pkg.sha256Sums.includes('  SHA256SUMS.txt'));

  const evidenceIndex = JSON.parse(
    new TextDecoder().decode(packageByPath.get('evidence/evidence_index.json')!.bytes)
  );
  assert.equal(evidenceIndex.summary.chapters, 22);
  assert.equal(evidenceIndex.summary.visaProfiles, 6);
  assert.equal(evidenceIndex.summary.economicEvidenceItems, 30);
  assert.equal(evidenceIndex.summary.economicCategories, 12);
  assert.equal(evidenceIndex.summary.actualVerifiedContribution, 0);
  assert.equal(evidenceIndex.summary.validationIssues.length, 0);
  assert.equal(evidenceIndex.economicRegister.length, 30);
  assert.equal(evidenceIndex.visaProfiles.length, 6);
  assert.equal(evidenceIndex.references.length, 12);
  assert.equal(evidenceIndex.evidenceRegister.length, 14);
  assert.equal(evidenceIndex.missingInformation.length, 9);

  const readme = new TextDecoder().decode(packageByPath.get('README.md')!.bytes);
  assert.ok(readme.includes('sha256sum -c SHA256SUMS.txt'));
  assert.ok(readme.includes('shasum -a 256 -c SHA256SUMS.txt'));
  assert.ok(readme.includes(pkg.htmlFileName));
  assert.ok(readme.includes('No network connection is required'));
  assert.ok(readme.includes('USD and GBP are kept separate'));

  const { PDFDocument } = await import('pdf-lib');
  for (const pdf of pdfFiles) {
    assert.equal(new TextDecoder().decode(pdf.bytes.subarray(0, 4)), '%PDF');
    const loaded = await PDFDocument.load(pdf.bytes);
    assert.ok(loaded.getPageCount() > 0, `${pdf.path} should have pages`);
    if (pdf.path.includes('Full_Business_Plan_Submission')) {
      assert.equal(loaded.getTitle(), 'AIGAMERIA Global Business Plan — Submission Dossier');
    }
    if (pdf.path.includes('Economic_Impact_Evidence_Register')) {
      assert.equal(loaded.getTitle(), 'AIGAMERIA Economic Impact Evidence Register');
    }
  }
});

test('offline package generation is reproducible with the same generated timestamp', async () => {
  const first = await buildOfflineSubmissionPackage(generatedAt);
  const second = await buildOfflineSubmissionPackage(generatedAt);
  assert.equal(first.html, second.html);
  assert.equal(first.manifestJson, second.manifestJson);
  assert.equal(first.sha256Sums, second.sha256Sums);
  assert.equal(first.packageFileName, second.packageFileName);
  assert.equal(sha256(first.zip), sha256(second.zip));
  assert.deepEqual(
    first.files.map((file) => [file.path, file.sha256, file.size]),
    second.files.map((file) => [file.path, file.sha256, file.size])
  );
});
