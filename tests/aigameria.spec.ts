import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

let browserErrors: string[] = [];

const sceneHeadings = [
  'Gaming has scale. Intelligence is still fragmented.',
  'One intelligence layer. Ten connected participants.',
  'Twelve modular pillars. No fictional traction.',
  'Free to the player. Durable by design.',
  'A contestable market, sized from the bottom up.',
  'A context engine, not a foundation-model arms race.',
  'Ambition is sequenced. Capital follows proof.',
  'A financial model that shows its assumptions.',
  'Capital follows milestones—not a promised valuation.',
  'THE INTELLIGENCE LAYER OF GAMING.',
];

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  expect(overflow, 'page should not overflow horizontally').toBeLessThanOrEqual(1);
}

async function enterExplore(page: Page) {
  const button = page.locator('.mode-button').filter({ hasText: 'Explore' });
  if ((await button.getAttribute('aria-pressed')) !== 'true') {
    await button.click();
  }
  await expect(page.locator('.gateway h1')).toBeVisible();
}

async function openSceneFromMenu(page: Page, title: string) {
  await page.locator('.dock-current').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page
    .locator('.scene-menu-item')
    .filter({ hasText: title })
    .click();
  await expect(page.getByRole('dialog')).toBeHidden();
}

test.beforeEach(async ({ page }) => {
  browserErrors = [];
  page.on('pageerror', (error) => browserErrors.push(error.message));
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      !message.text().startsWith('Failed to load resource')
    ) {
      browserErrors.push(message.text());
    }
  });
});

test.afterEach(() => {
  expect(browserErrors, 'browser runtime and console errors').toEqual([]);
});

test('gateway and all 11 environments are reachable without horizontal overflow', async ({
  page,
}) => {
  await page.goto('/');
  await enterExplore(page);
  await expect(page.locator('.gateway h1')).toHaveText('AIGAMERIA');
  await expect(page.locator('.gateway-tagline')).toHaveText(
    'THE INTELLIGENCE LAYER OF GAMING.'
  );
  await expect(page.locator('.gateway-message')).toContainText(
    'connecting players, games, AI agents, creators'
  );
  await expect(page.locator('.floating-dock')).toBeVisible();
  await expect(page.locator('.scene-menu')).toHaveCount(0);
  await expectNoHorizontalOverflow(page);

  for (let index = 0; index < sceneHeadings.length; index += 1) {
    await page.locator('button[aria-label="Next environment"]').click();
    if (index === sceneHeadings.length - 1) {
      await expect(page.locator('.future-copy h2')).toContainText(
        'THE INTELLIGENCE LAYER OF GAMING.'
      );
      await expect(page.locator('.future-horizon-card')).toHaveCount(3);
    } else {
      await expect(page.locator('.scene-header h2')).toContainText(sceneHeadings[index]);
      await expect(page.locator('.scene')).toHaveCount(1);
    }
    await expectNoHorizontalOverflow(page);
  }

  await page.locator('button[aria-label="Next environment"]').click();
  await expect(page.locator('.gateway h1')).toBeVisible();
  await expect(page).toHaveURL(/#gateway$/);
});

test('environment menu jumps directly, focuses its close control, and closes with Escape', async ({
  page,
}) => {
  await page.goto('/');
  await enterExplore(page);
  await page.locator('.dock-current').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('.scene-menu-item')).toHaveCount(11);
  await expect(page.getByRole('button', { name: 'Close environment menu' })).toBeFocused();
  await expect(dialog).toContainText('Investor Presentation');
  await expect(dialog).toContainText('Deep Research');
  await expectNoHorizontalOverflow(page);

  await page
    .locator('.scene-menu-item')
    .filter({ hasText: 'Technology & Architecture' })
    .click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#technology$/);
  await expect(page.locator('.scene-header h2')).toContainText(
    'A context engine, not a foundation-model arms race.'
  );

  await page.keyboard.press('m');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('.app')).not.toHaveClass(/menu-open/);
});

test('ecosystem map exposes each participant and reveals its role, value, and relationship', async ({
  page,
}) => {
  await page.goto('/');
  await enterExplore(page);
  await openSceneFromMenu(page, 'The AIGAMERIA Universe');
  const width = page.viewportSize()?.width ?? 0;

  if (width >= 1080) {
    await expect(page.locator('.orbit-map')).toBeVisible();
    await expect(page.locator('.ecosystem-grid')).toBeHidden();
  } else {
    await expect(page.locator('.orbit-map')).toBeHidden();
    await expect(page.locator('.ecosystem-grid')).toBeVisible();
  }

  const target =
    width >= 1080
      ? page.locator('.orbit-node').filter({ hasText: 'AI Intelligence' })
      : page.locator('.ecosystem-card').filter({ hasText: 'AI Intelligence' });
  await target.click();
  await expect(page.locator('.universe-detail .eyebrow')).toHaveText('Reasoning layer');
  await expect(page.locator('.universe-detail h3')).toHaveText('AI Intelligence');
  await expect(page.locator('.universe-detail')).toContainText('AIGAMERIA’s multi-model');
  await expect(page.locator('.universe-detail')).toContainText('Roadmap phase');
  await expect(page.locator('.universe-detail')).toContainText('Central role');
  await expectNoHorizontalOverflow(page);
});

test('product universe distinguishes planned and concept pillars and never claims production traction', async ({
  page,
}) => {
  await page.goto('/');
  await enterExplore(page);
  await openSceneFromMenu(page, 'The Product Universe');
  await expect(page.locator('.product-card')).toHaveCount(12);
  await expect(page.locator('.product-counts .data-value')).toHaveText(['7', '5', '0', '12']);
  await expect(page.locator('.scene-products')).toContainText(
    'none is presented as live production software'
  );

  await page
    .locator('.product-selector .segment-tab')
    .filter({ hasText: 'CONCEPT' })
    .click();
  await expect(page.locator('.product-card')).toHaveCount(5);
  await page.locator('.product-card').first().click();
  await expect(page.locator('.product-detail .status-pill')).toHaveText('CONCEPT');

  await page
    .locator('.product-selector .segment-tab')
    .filter({ hasText: 'PLANNED' })
    .click();
  await expect(page.locator('.product-card')).toHaveCount(7);
  await page.locator('.product-card').first().click();
  await expect(page.locator('.product-detail .status-pill')).toHaveText('PLANNED');
  await expect(page.locator('.scene-products')).toContainText(
    /SOURCE AUDIT: 0 PRODUCTION-VERIFIED/i
  );
  await expectNoHorizontalOverflow(page);
});

test('financial center switches scenario, metric, and year with live model values', async ({
  page,
}) => {
  await page.goto('/');
  await enterExplore(page);
  await openSceneFromMenu(page, 'Financial Intelligence');

  await expect(page.locator('.financial-kpis .data-cell')).toHaveCount(6);
  await expect(page.locator('.year-picker .year-tab')).toHaveCount(11);
  await expect(page.locator('.line-chart polyline')).toHaveCount(3);
  await expect(page.locator('.financial-kpis .data-cell').nth(0)).toContainText('$20.96M');
  await expect(page.locator('.financial-kpis .data-cell').nth(1)).toContainText('$19.35M');
  await expect(page.locator('.financial-kpis .data-cell').nth(3)).toContainText('FY 2031');
  await expect(page.locator('.mix-legend-row')).toHaveCount(5);

  await page
    .locator('.financial-controls .segment-tab')
    .filter({ hasText: 'Aggressive' })
    .click();
  await expect(page.locator('.financial-kpis .data-cell').nth(0)).toContainText('$51.55M');
  await expect(page.locator('.financial-chart-panel h3')).toContainText(
    'Recognized revenue across three scenarios'
  );

  await page.locator('.metric-tab').filter({ hasText: 'EBITDA' }).click();
  await expect(page.locator('.financial-chart-panel h3')).toContainText(
    'EBITDA across three scenarios'
  );

  await page.locator('.year-picker .year-tab').filter({ hasText: '2037' }).click();
  await expect(page.locator('.chart-readout')).toContainText('2037');

  const text = await page.locator('.scene-financial').innerText();
  expect(text).not.toContain('NaN');
  expect(text).not.toContain('undefined');
  await expectNoHorizontalOverflow(page);
});

test('deep research renders all 48 chapters, searches content, and opens the Executive Summary', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Read the Executive Summary' }).click();

  await expect(page.locator('.research-shell')).toBeVisible();
  await expect(page.locator('.research-chapter')).toHaveCount(48);
  await expect(page.locator('.toc-item')).toHaveCount(48);
  await expect(page.locator('.research-chapter .bp-table')).toHaveCount(68);
  await expect(page.locator('.bp-diagram svg')).toHaveCount(5);
  await expect(page.locator('#chapter-2')).toBeInViewport();
  await expect(page).toHaveURL(/#research-2$/);
  await expectNoHorizontalOverflow(page);

  const search = page.getByRole('searchbox', { name: 'Search the full business plan' });
  await search.fill('TAM');
  await expect(page.locator('.search-result-count')).toContainText('chapters match');
  const filteredCount = await page.locator('.research-chapter').count();
  expect(filteredCount).toBeGreaterThan(0);
  expect(filteredCount).toBeLessThan(48);

  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.locator('.research-chapter')).toHaveCount(48);

  const width = page.viewportSize()?.width ?? 0;
  if (width >= 1080) {
    await page
      .locator('.toc-item')
      .filter({ hasText: 'Financial Assumptions and Legacy Workbook Audit' })
      .click();
    await expect(page.locator('.toc-item.is-active')).toContainText(
      'Financial Assumptions'
    );
  } else {
    const chapterPicker = page.locator('.mobile-chapter-picker select');
    await chapterPicker.selectOption('36');
    await expect(chapterPicker).toHaveValue('36');
  }
  await expect(page.locator('#chapter-36')).toBeInViewport();
});

test('investor presentation mode hides site chrome and supports keyboard control', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Investor Presentation', exact: true }).click();
  await expect(page.locator('.presentation-bar')).toBeVisible();
  await expect(page.locator('.presentation-controls')).toBeVisible();
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.locator('.floating-dock')).toHaveCount(0);
  await expect(page.locator('.presentation-counter')).toContainText('01 / 11');

  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.presentation-counter')).toContainText('02 / 11');
  await expect(page).toHaveURL(/#opportunity$/);

  await page.keyboard.press('p');
  await expect(page.locator('.presentation-bar')).toBeHidden();
  await expect(page.locator('.floating-dock')).toBeVisible();
  await expect(page.locator('.site-header')).toBeVisible();

  await page.keyboard.press('p');
  await expect(page.locator('.presentation-bar')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.presentation-bar')).toBeHidden();

  await page.keyboard.press('3');
  await expect(page).toHaveURL(/#universe$/);
  await expect(page.locator('.scene-header h2')).toContainText(
    'One intelligence layer. Ten connected participants.'
  );
  await page.keyboard.press('Home');
  await expect(page).toHaveURL(/#gateway$/);
  await expect(page.locator('.gateway h1')).toBeVisible();
});

test('print action prepares the full research document and calls browser print', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const testWindow = window as unknown as { __printed: number };
    testWindow.__printed = 0;
    window.print = () => {
      testWindow.__printed += 1;
    };
  });
  await page.goto('/');
  await page.locator('button[aria-label="Print or save the full plan as PDF"]').click();

  await expect(page.locator('.research-shell')).toBeVisible();
  await expect(page.locator('.research-chapter')).toHaveCount(48);
  await expect
    .poll(
      async () =>
        page.evaluate(
          () => (window as unknown as { __printed: number }).__printed
        ),
      { timeout: 5000 }
    )
    .toBeGreaterThan(0);
});

test('print stylesheet shows the cover and complete document while hiding navigation', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await expect(page.locator('.research-shell')).toBeVisible();
  await expect(page.locator('.research-chapter')).toHaveCount(48);
  await page.emulateMedia({ media: 'print' });

  await expect(page.locator('.print-cover')).toBeVisible();
  await expect(page.locator('.print-cover')).toContainText('AIGAMERIA');
  await expect(page.locator('.research-document')).toBeVisible();
  await expect(page.locator('.research-toc')).toBeHidden();
  await expect(page.locator('.source-vault')).toBeHidden();
  await expect(page.locator('.research-toolbar')).toBeHidden();
  await expect(page.locator('.research-footer')).toBeHidden();
  await expect(page.locator('.floating-dock')).toHaveCount(0);

  const printColors = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const doc = getComputedStyle(document.querySelector('.research-document') as Element);
    return { bodyBackground: body.backgroundColor, docBackground: doc.backgroundColor };
  });
  expect(printColors.bodyBackground).toBe('rgb(255, 255, 255)');
  expect(printColors.docBackground).toBe('rgb(255, 255, 255)');
  await expectNoHorizontalOverflow(page);
});

test('executive command center exposes ten spatial destinations and evidence-aware company state', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.command-center')).toBeVisible();
  await expect(page.locator('.command-center h1')).toHaveText('AIGAMERIA');
  await expect(page.locator('.hq-mobile-destination')).toHaveCount(10);
  await expect(page.locator('.hq-rail-item')).toHaveCount(10);
  await expect(page.locator('.command-kpi')).toHaveCount(12);
  await expect(page.locator('.command-center')).toContainText('Not Connected');
  await expect(page.locator('.command-center')).toContainText('0 signed partners');
  await expectNoHorizontalOverflow(page);

  const width = page.viewportSize()?.width ?? 0;
  const financialDestination =
    width <= 820
      ? page.locator('.hq-mobile-destination').filter({ hasText: 'Financial Intelligence Center' })
      : page.locator('.hq-rail-item').filter({ hasText: 'Financial Intelligence Center' });
  await financialDestination.click();
  await expect(page.locator('.hq-detail h3')).toHaveText('Financial Intelligence Center');
  await page.locator('.hq-detail .button-warm').click();
  await expect(page).toHaveURL(/#financial$/);
  await expect(page.locator('.scene-header h2')).toContainText(
    'A financial model that shows its assumptions.'
  );
});

test('operations board tracks completion and executive desk answers from local evidence', async ({
  page,
}) => {
  await page.goto('/');
  const width = page.viewportSize()?.width ?? 0;
  const operationsDestination =
    width <= 820
      ? page.locator('.hq-mobile-destination').filter({ hasText: 'Operations Center' })
      : page.locator('.hq-rail-item').filter({ hasText: 'Operations Center' });
  await operationsDestination.click();
  await expect(page.locator('.hq-detail h3')).toHaveText('Operations Center');
  await page.locator('.hq-detail .button-warm').click();
  await expect(page.locator('#operations-panel')).toBeInViewport();
  await expect(page.locator('.operation-row')).toHaveCount(8);
  await expect(page.locator('.operation-approval').first()).toContainText('Approval required');

  const firstInitiativeCheckbox = page.locator('.operation-row input[type="checkbox"]').first();
  await firstInitiativeCheckbox.evaluate((element) => (element as HTMLInputElement).click());
  await expect(firstInitiativeCheckbox).toBeChecked();
  await expect(page.locator('.operation-state.is-done')).toHaveCount(1);
  await expect
    .poll(async () =>
      page.evaluate(() => window.localStorage.getItem('aigameria.business-os.initiatives.v1'))
    )
    .toContain('"completed":true');

  await page.locator('#executive-question').fill('What is the cash and revenue risk?');
  await page.getByRole('button', { name: 'Explain' }).click();
  await expect(page.locator('.command-answer')).toBeVisible();
  await expect(page.locator('.command-answer')).toContainText('Evidence:');
  await expect(page.locator('.command-answer')).toContainText('Limitation:');
  await expectNoHorizontalOverflow(page);
});

test('financial risk lab runs seeded Monte Carlo ranges and validates every stress scenario', async ({
  page,
}) => {
  await page.goto('/');
  await enterExplore(page);
  await openSceneFromMenu(page, 'Financial Intelligence');
  await page.locator('.monte-carlo-panel').scrollIntoViewIfNeeded();
  await page.locator('.monte-controls select').selectOption('100');
  await page.getByRole('button', { name: 'Run Monte Carlo' }).click();

  await expect(page.locator('.monte-results')).toBeVisible();
  await expect(page.locator('.monte-result-grid > div')).toHaveCount(6);
  await expect(page.locator('.monte-results')).toContainText('100 seeded runs');
  await expect(page.locator('.stress-table tbody tr')).toHaveCount(12);
  await expect(page.locator('.stress-table tbody')).toContainText('Finite / valid');
  const text = await page.locator('.risk-lab').innerText();
  expect(text).not.toContain('NaN');
  await expectNoHorizontalOverflow(page);
});

test('business OS CRM records persist across reload with audit history', async ({ page }) => {
  await page.goto('/');
  const workspace = page.locator('.os-workspace');
  await workspace.scrollIntoViewIfNeeded();
  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'CRM' }).click();
  await page.getByLabel('Contact name').fill('Ada Persistence');
  await page.getByLabel('Email').fill('ada@example.test');
  await page.getByRole('button', { name: 'Add contact' }).click();
  await expect(workspace).toContainText('Ada Persistence');

  await page.reload();
  await page.locator('.os-workspace').scrollIntoViewIfNeeded();
  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'CRM' }).click();
  await expect(page.locator('.os-workspace')).toContainText('Ada Persistence');

  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'Audit' }).click();
  await expect(page.locator('.os-workspace')).toContainText('contacts');
  await expect(page.locator('.os-workspace')).toContainText('Created from CRM form');
  await expectNoHorizontalOverflow(page);
});

test('business OS ledger, agent execution and human approval workflows work end to end', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.os-workspace').scrollIntoViewIfNeeded();
  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'Finance' }).click();
  await page.getByLabel('Category').fill('Consumer Pro');
  await page.getByLabel('Amount (USD)').fill('250');
  await page.getByLabel('Description').fill('Actual pilot revenue');
  await page.getByRole('button', { name: 'Post actual ledger entry' }).click();
  await expect(page.locator('.os-panel')).toContainText('$250');

  await page.reload();
  await page.locator('.os-workspace').scrollIntoViewIfNeeded();
  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'Finance' }).click();
  await expect(page.locator('.os-panel')).toContainText('Actual posted revenue');
  await expect(page.locator('.os-panel')).toContainText('$250');

  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'Execution' }).click();
  await page.getByRole('button', { name: 'Run agent & create tasks' }).click();
  await expect(page.locator('.os-panel')).toContainText('3 tasks processed');
  await expect(page.locator('.os-panel')).toContainText('TASK-CFO-FINANCE-01');

  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'Governance' }).click();
  await expect(page.locator('.os-panel .os-task-row')).toHaveCount(1);
  await page.getByRole('button', { name: 'Approve' }).first().click();
  await expect(page.locator('.os-panel .os-task-row')).toHaveCount(0);
  await expect(page.locator('.os-panel')).toContainText('No pending approvals');
  await expectNoHorizontalOverflow(page);
});

test('business OS document center generates a downloadable PDF from the unified snapshot', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.os-workspace').scrollIntoViewIfNeeded();
  await page.locator('.os-tabs .segment-tab').filter({ hasText: 'Documents' }).click();
  await expect(page.locator('.os-document-row')).toHaveCount(15);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Generate & download' }).first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('AIGAMERIA_Executive_Summary_');
  expect(download.suggestedFilename()).toContain('.pdf');
  await expect(page.locator('.os-panel')).toContainText('generated (PDF');
  await expectNoHorizontalOverflow(page);
});

test('economic impact evidence register separates classifications, filters items and exports a valid PDF', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await expect(page.locator('.research-shell')).toBeVisible();
  await page.getByRole('button', { name: 'Submission Dossier (22)' }).click();
  await expect(page.locator('.submission-shell')).toBeVisible();

  const register = page.locator('.economic-register-panel');
  await expect(register).toBeVisible();
  await expect(register).toContainText('Actual verified contribution');
  await expect(register).toContainText('No actual revenue, wages, tax, partnership or investment verified');
  await expect(page.locator('.economic-category-card')).toHaveCount(12);
  await expect(page.locator('.economic-missing-warning')).toHaveCount(12);
  await expect(page.locator('.economic-register-item')).toHaveCount(30);
  await expect(page.locator('.economic-validation-status')).toContainText('Validation: 0 issues');
  await expect(page.locator('.economic-dossier-link').first()).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByLabel('Filter evidence by category').selectOption('Revenue projections and assumptions');
  await expect(page.locator('.economic-register-item')).toHaveCount(4);
  await expect(page.locator('.economic-register-item').first()).toContainText('EI-08');
  await page.getByLabel('Filter evidence by classification').selectOption('Missing evidence');
  await expect(page.locator('.economic-register-item')).toHaveCount(1);
  await expect(page.locator('.economic-register-item')).toContainText('EI-11');
  await page.getByLabel('Filter evidence by category').selectOption('All');
  await expect(page.locator('.economic-register-item')).toHaveCount(12);
  await page.getByLabel('Filter evidence by classification').selectOption('All');
  await expect(page.locator('.economic-register-item')).toHaveCount(30);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Economic Impact Evidence PDF' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('AIGAMERIA_Economic_Impact_Evidence_Register_');
  expect(download.suggestedFilename()).toContain('.pdf');
  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = await readFile(path as string);
  expect(bytes.subarray(0, 4).toString()).toBe('%PDF');
  await expectNoHorizontalOverflow(page);
});

test('offline submission package exports self-contained HTML and opens with network disabled', async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  await page.goto('/');
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await expect(page.locator('.research-shell')).toBeVisible();
  await page.getByRole('button', { name: 'Submission Dossier (22)' }).click();
  await expect(page.locator('.submission-shell')).toBeVisible();

  const htmlDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Standalone HTML' }).click();
  const htmlDownload = await htmlDownloadPromise;
  expect(htmlDownload.suggestedFilename()).toContain('AIGAMERIA_Offline_Submission_Dossier_');
  expect(htmlDownload.suggestedFilename()).toContain('.html');
  const htmlPath = await htmlDownload.path();
  expect(htmlPath).not.toBeNull();
  const htmlText = await readFile(htmlPath as string, 'utf8');
  expect(htmlText).toContain('<!doctype html>');
  expect((htmlText.match(/data-chapter="/g) ?? []).length).toBe(22);
  expect((htmlText.match(/data-visa-profile="/g) ?? []).length).toBe(6);
  expect((htmlText.match(/data-economic-evidence="/g) ?? []).length).toBe(30);
  expect((htmlText.match(/class="economic-category-card"/g) ?? []).length).toBe(12);
  expect(htmlText).not.toContain('<script src=');
  expect(htmlText).not.toContain('<link rel="stylesheet"');
  const stableHtmlPath = testInfo.outputPath('AIGAMERIA_Offline_Submission_Dossier.html');
  await mkdir(dirname(stableHtmlPath), { recursive: true });
  await writeFile(stableHtmlPath, htmlText);

  const offlineContext = await browser.newContext({
    viewport: page.viewportSize() ?? { width: 402, height: 874 },
  });
  await offlineContext.route(/^https?:\/\//, (route) => route.abort());
  const offlinePage = await offlineContext.newPage();
  const nonFileRequests: string[] = [];
  const offlineErrors: string[] = [];
  offlinePage.on('request', (request) => {
    if (!request.url().startsWith('file:')) nonFileRequests.push(request.url());
  });
  offlinePage.on('pageerror', (error) => offlineErrors.push(error.message));
  await offlinePage.goto(`file://${stableHtmlPath}`);
  await offlineContext.setOffline(true);
  await expect(offlinePage.locator('h1')).toContainText('Offline Submission Dossier');
  await expect(offlinePage.locator('[data-chapter]')).toHaveCount(22);
  await expect(offlinePage.locator('[data-visa-profile]')).toHaveCount(6);
  await expect(offlinePage.locator('[data-economic-evidence]')).toHaveCount(30);
  await expect(offlinePage.locator('.economic-category-card')).toHaveCount(12);
  await expect(offlinePage.locator('.economic-missing-warning')).toHaveCount(12);
  await expect(offlinePage.locator('.overview-grid')).toContainText('0 issues');
  await expect(offlinePage.locator('[data-chart="financial-trajectory"] svg')).toHaveCount(1);
  await expect(offlinePage.locator('#visa-profiles')).toContainText('United Kingdom');
  await expect(offlinePage.locator('#references')).toContainText('REF-01');
  expect(nonFileRequests).toEqual([]);
  expect(offlineErrors).toEqual([]);

  const brokenAnchors = await offlinePage.evaluate(() =>
    Array.from(document.querySelectorAll('a[href^="#"]'))
      .map((anchor) => anchor.getAttribute('href')?.slice(1) ?? '')
      .filter((id) => !document.getElementById(id))
  );
  expect(brokenAnchors).toEqual([]);
  expect(
    await offlinePage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    )
  ).toBeLessThanOrEqual(1);

  await offlinePage.evaluate(() => {
    document.documentElement.dir = 'rtl';
  });
  await expect(offlinePage.locator('html')).toHaveAttribute('dir', 'rtl');
  expect(
    await offlinePage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    )
  ).toBeLessThanOrEqual(1);
  await offlinePage.evaluate(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.style.setProperty('scroll-behavior', 'auto');
  });
  await offlinePage.locator('.toc a[href="#chapter-22"]').click();
  await expect(offlinePage.locator('#chapter-22')).toBeInViewport();
  await offlinePage.locator('.toc a[href="#economic-impact-register"]').click();
  await expect(offlinePage.locator('#economic-impact-register')).toBeInViewport();
  await offlineContext.close();

  const packageDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Offline Submission Package' }).click();
  const packageDownload = await packageDownloadPromise;
  expect(packageDownload.suggestedFilename()).toContain('AIGAMERIA_Offline_Submission_Package_');
  expect(packageDownload.suggestedFilename()).toContain('.zip');
  const packagePath = await packageDownload.path();
  expect(packagePath).not.toBeNull();
  const packageBytes = await readFile(packagePath as string);
  expect(packageBytes.subarray(0, 4).toString()).toBe('PK\u0003\u0004');
  await expect(page.locator('.submission-shell')).toContainText('Offline package generated');
  await expectNoHorizontalOverflow(page);
});

test('UK opportunity track verifies pathways, endorsers, eligibility, drafts and application preparation without sending or submitting', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await expect(page.locator('.research-shell')).toBeVisible();
  await page.getByRole('button', { name: 'UK Opportunity Track' }).click();
  await expect(page.locator('.uk-track-shell')).toBeVisible();
  await expect(page.locator('h1')).toContainText('UK Startup Visa');
  await expect(page.locator('[data-uk-opportunity]')).toHaveCount(16);
  await expect(page.locator('[data-uk-pathway]')).toHaveCount(5);
  await expect(page.locator('.uk-pathway-table')).toContainText('Start-up visa (closed to new applicants)');
  await expect(page.locator('.uk-pathway-table')).toContainText('Innovator Founder visa');
  await expect(page.locator('[data-uk-opportunity="ukes"] summary')).toContainText('UK Endorsing Services');
  await expect(page.locator('[data-uk-opportunity="innovator-international"] summary')).toContainText('Innovator International');
  await expect(page.locator('[data-uk-opportunity="envestors"] summary')).toContainText('Envestors Limited');
  await expect(page.locator('[data-uk-opportunity="gep"] summary')).toContainText('Global Entrepreneur Programme');
  await expect(page.locator('[data-uk-opportunity="uk-start-up-visa-closed"] summary')).toContainText('Start-up visa (closed to new applicants)');
  await expect(page.locator('[data-uk-email-draft]')).toHaveCount(15);
  await expect(page.locator('[data-uk-missing-item]')).toHaveCount(17);
  await expect(page.locator('[data-uk-email-integration]')).toHaveCount(6);
  await expect(page.locator('[aria-labelledby="uk-email-integration-heading"]')).toContainText('Provider status: not connected');
  await expect(page.locator('.uk-opportunity-card[data-uk-opportunity="ukes"] summary')).toContainText('Potentially Eligible');
  await expect(page.locator('.uk-opportunity-card[data-uk-opportunity="gep"] summary')).toContainText('Not Eligible');
  await expectNoHorizontalOverflow(page);

  await page.getByLabel('Filter UK opportunities by eligibility').selectOption('Potentially Eligible');
  await expect(page.locator('[data-uk-opportunity]')).toHaveCount(5);
  await page.getByLabel('Filter UK opportunities by eligibility').selectOption('All');
  await expect(page.locator('[data-uk-opportunity]')).toHaveCount(16);

  await page.getByLabel('Select opportunity for application preparation').selectOption('ukes');
  await page.getByRole('button', { name: 'Prepare application pack' }).click();
  await expect(page.locator('[data-uk-application-status]')).toHaveAttribute('data-uk-application-status', 'APPLICATION_PREPARED');
  await expect(page.locator('.uk-application-record')).toContainText('No application has been submitted');
  await page.getByRole('button', { name: 'Request submission approval' }).click();
  await expect(page.locator('[data-uk-application-status]')).toHaveAttribute('data-uk-application-status', 'AWAITING_SUBMISSION_APPROVAL');
  await expect(page.locator('.uk-application-record')).toContainText('No application has been submitted by this workflow');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download UK Report' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('AIGAMERIA_UK_Opportunity_and_Eligibility_Report_');
  const reportPath = await download.path();
  const report = await readFile(reportPath as string, 'utf8');
  expect(report).toContain('Emails actually sent: 0');
  expect(report).toContain('Applications submitted: 0');
  await expectNoHorizontalOverflow(page);
});

test('UK founder execution dashboard tracks fact pack, documents, plan, financial model, comparison, packs, email status and workflow', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.goto('/');
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await expect(page.locator('.research-shell')).toBeVisible();
  await page.getByRole('button', { name: 'UK Opportunity Track' }).click();
  await expect(page.locator('.uk-track-shell')).toBeVisible();
  const dashboard = page.locator('.uk-execution-dashboard');
  await expect(dashboard).toBeVisible();
  await expect(page.locator('[data-founder-fact]')).toHaveCount(22);
  const identityFact = page.locator('[data-founder-fact="founder-identity-nationality"]');
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'UNKNOWN');
  await identityFact.getByLabel('Founder identity and nationality value').fill('Founder identity supplied for test workflow only');
  await identityFact.getByLabel('Founder identity and nationality source').fill('Founder confirmation');
  await identityFact.getByRole('button', { name: 'Save as user-provided' }).click();
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'USER_PROVIDED');
  await identityFact.getByLabel('Upload document for Founder identity and nationality').setInputFiles({
    name: 'identity-proof.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Test document metadata only'),
  });
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'DOCUMENT_UPLOADED');
  await identityFact.getByRole('button', { name: 'Verify with document' }).click();
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'VERIFIED');
  await identityFact.getByRole('button', { name: 'Approve' }).click();
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'APPROVED');
  await expect(dashboard).toContainText('1/22');

  const planDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download UK Business Plan' }).click();
  const planDownload = await planDownloadPromise;
  expect(planDownload.suggestedFilename()).toContain('AIGAMERIA_UK_Business_Plan');
  const planPath = await planDownload.path();
  const planHtml = await readFile(planPath as string, 'utf8');
  expect(planHtml).toContain('Section 23');
  expect(planHtml).toContain('Universal Game Translator');
  expect(planHtml).toContain('Missing evidence');

  await page.locator('.uk-execution-dashboard summary').filter({ hasText: 'Edit assumptions' }).click();
  await page.getByLabel('Assumption Consumer Pro ARPU').fill('15');
  await page.getByLabel('Financial scenario').selectOption('worst');
  const modelDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download Financial Model' }).click();
  const modelDownload = await modelDownloadPromise;
  expect(modelDownload.suggestedFilename()).toContain('AIGAMERIA_UK_Financial_Model_2027_2029_worst');
  const modelPath = await modelDownload.path();
  const modelHtml = await readFile(modelPath as string, 'utf8');
  expect(modelHtml).toContain('GBP 250,000');
  expect(modelHtml).toContain('FORECAST');
  expect(modelHtml).toContain('not secured');

  await expect(dashboard).toContainText('Highest weighted score');
  const envestorsPackPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download Envestors Limited pack' }).click();
  const envestorsPack = await envestorsPackPromise;
  expect(envestorsPack.suggestedFilename()).toContain('envestors_Application_Pack_DRAFT');
  const packPath = await envestorsPack.path();
  const packHtml = await readFile(packPath as string, 'utf8');
  expect(packHtml).toContain('DRAFT — NOT SUBMITTED');
  expect(packHtml).toContain('envestors-16');

  await expect(dashboard).toContainText('Provider status: BLOCKED');
  await expect(dashboard).toContainText('0 sent · 0 replies');
  await expect(dashboard).toContainText('POST /api/uk-email/send');

  await page.getByRole('button', { name: 'Initialize execution workflow' }).click();
  await expect(page.locator('[data-uk-workflow-status]')).toHaveAttribute('data-uk-workflow-status', 'FACT_COLLECTION');
  await expect(page.locator('[data-uk-workflow-status]')).toContainText('Founder facts and evidence collection required');
  await expect(page.locator('[data-uk-workflow-status]')).toContainText('Outstanding requirements');
  await page.getByRole('button', { name: 'Advance workflow' }).click();
  await expect(page.locator('.uk-execution-dashboard .os-error')).toContainText('Cannot advance');
  await expect(page.locator('[data-uk-workflow-status]')).toHaveAttribute('data-uk-workflow-status', 'FACT_COLLECTION');
  await expectNoHorizontalOverflow(page);
});

test('live server workspace authenticates, persists founder facts and gates email and workflow without auto-sending', async ({
  page,
}) => {
  test.skip(process.env.E2E_SERVER_MODE !== 'server', 'requires the PostgreSQL-backed server workspace');
  test.setTimeout(180_000);
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `e2e-${unique}@example.com`;
  await page.goto('/');
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await expect(page.locator('.research-shell')).toBeVisible();
  await page.getByRole('button', { name: 'UK Opportunity Track' }).click();
  await expect(page.locator('.uk-track-shell')).toBeVisible();

  const cloudPanel = page.locator('.uk-cloud-panel');
  await expect(cloudPanel).toHaveAttribute('data-uk-backend-status', 'AUTH_REQUIRED');
  await cloudPanel.getByRole('button', { name: 'Need an account? Register' }).click();
  await cloudPanel.getByLabel('Server account email').fill(email);
  await cloudPanel.getByLabel('Server account display name').fill('E2E Founder');
  await cloudPanel.getByLabel('Server account password').fill('Correct-Horse-Battery-9');
  await cloudPanel.getByRole('button', { name: 'Create workspace' }).click();
  await expect(cloudPanel).toHaveAttribute('data-uk-backend-status', 'READY', { timeout: 30_000 });
  await expect(cloudPanel).toContainText(email);
  await expect(cloudPanel.locator('[data-uk-backend-overview]')).toContainText('0/22');
  await expect(cloudPanel).toContainText('15 drafts · 0 provider-accepted · 0 replies');

  const identityFact = page.locator('[data-founder-fact="founder-identity-nationality"]');
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'UNKNOWN');
  await identityFact.getByLabel('Founder identity and nationality value').fill('Synthetic E2E founder identity value');
  await identityFact.getByLabel('Founder identity and nationality source').fill('E2E founder confirmation');
  await identityFact.getByRole('button', { name: 'Save as user-provided' }).click();
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'USER_PROVIDED');
  await identityFact.getByLabel('Upload document for Founder identity and nationality').setInputFiles({
    name: 'e2e-identity.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Synthetic E2E server document content. Passport identity evidence.'),
  });
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'DOCUMENT_UPLOADED', { timeout: 20_000 });
  await expect(page.locator('[data-uk-cloud-documents]')).toContainText('e2e-identity.txt');
  await expect(page.locator('[data-uk-suggestion]').first()).toContainText('AI_SUGGESTION');
  await identityFact.getByRole('button', { name: 'Verify with document' }).click();
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'VERIFIED');
  await identityFact.getByRole('button', { name: 'Approve' }).click();
  await expect(identityFact).toHaveAttribute('data-founder-fact-status', 'APPROVED');

  await page.getByLabel('Execution endorsing body').selectOption('ukes');
  await expect(page.locator('.uk-execution-dashboard')).toContainText('No server execution workflow exists yet for UKES Innovator Founder endorsement');
  await page.getByRole('button', { name: 'Initialize execution workflow' }).click();
  await expect(page.locator('[data-uk-cloud-workflow-status]')).toHaveAttribute('data-uk-cloud-workflow-status', 'FACT_COLLECTION');
  await expect(page.locator('[data-uk-cloud-workflow-status]')).toContainText('founder facts still UNKNOWN');
  await page.getByRole('button', { name: 'Advance workflow' }).click();
  await expect(cloudPanel.locator('.os-error')).toContainText('Cannot advance workflow');
  await expect(page.locator('[data-uk-cloud-workflow-status]')).toHaveAttribute('data-uk-cloud-workflow-status', 'FACT_COLLECTION');

  const ukesDraft = page.locator('[data-uk-email-draft-row="ukes"]');
  await expect(ukesDraft).toHaveAttribute('data-uk-draft-status', 'DRAFT');
  await ukesDraft.locator('summary').click();
  await ukesDraft.locator('input[type="checkbox"]').check();
  await ukesDraft.getByRole('button', { name: 'Record explicit founder approval' }).click();
  await expect(ukesDraft).toHaveAttribute('data-uk-draft-status', 'APPROVED');
  await expect(ukesDraft.getByRole('button', { name: 'Send approved email' })).toBeDisabled();
  await expect(page.locator('[data-uk-cloud-email]')).toContainText('Provider status: BLOCKED');

  await page.reload();
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await page.getByRole('button', { name: 'UK Opportunity Track' }).click();
  await expect(page.locator('.uk-cloud-panel')).toHaveAttribute('data-uk-backend-status', 'READY', { timeout: 30_000 });
  const persistedFact = page.locator('[data-founder-fact="founder-identity-nationality"]');
  await expect(persistedFact).toHaveAttribute('data-founder-fact-status', 'APPROVED');
  await expectNoHorizontalOverflow(page);
});

test('submission dossier renders 22 chapters, sourced visa profiles, interactive finance and valid PDFs', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.locator('.mode-button').filter({ hasText: 'Research' }).click();
  await expect(page.locator('.research-shell')).toBeVisible();
  await page.getByRole('button', { name: 'Submission Dossier (22)' }).click();
  await expect(page.locator('.submission-shell')).toBeVisible();
  await expect(page.locator('[data-submission-chapter]')).toHaveCount(22);
  await expect(page.locator('.submission-shell .research-toc .toc-item')).toHaveCount(22);
  await expect(page.locator('.visa-profile')).toHaveCount(6);
  await expect(page.locator('.submission-shell')).toContainText('£250,000');
  await expect(page.locator('.submission-shell')).toContainText('0 live-verified');
  await expect(page.locator('.submission-shell')).toContainText('PLANNED');
  await expect(page.locator('.submission-financial-panel')).toBeVisible();
  await expect(page.locator('.submission-financial-panel .line-chart polyline')).toHaveCount(3);
  await expect(page.locator('.submission-financial-panel')).toContainText('2031 recognized revenue');
  await expect(page.locator('.submission-financial-panel')).toContainText('Not Exit ARR');
  await expectNoHorizontalOverflow(page);

  const fullDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Full Business Plan PDF' }).first().click();
  const fullDownload = await fullDownloadPromise;
  expect(fullDownload.suggestedFilename()).toContain('AIGAMERIA_Full_Business_Plan_Submission_');
  expect(fullDownload.suggestedFilename()).toContain('.pdf');
  const fullPath = await fullDownload.path();
  expect(fullPath).not.toBeNull();
  const fullBytes = await readFile(fullPath as string);
  expect(fullBytes.subarray(0, 4).toString()).toBe('%PDF');

  const execDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Executive Summary PDF' }).click();
  const execDownload = await execDownloadPromise;
  expect(execDownload.suggestedFilename()).toContain('AIGAMERIA_Executive_Summary_Submission_');
  const execPath = await execDownload.path();
  const execBytes = await readFile(execPath as string);
  expect(execBytes.subarray(0, 4).toString()).toBe('%PDF');

  await page.locator('.visa-profile summary').first().click();
  const ukProfile = page.locator('.visa-profile').first();
  await expect(ukProfile).toContainText('Availability: Active');
  await expect(ukProfile).toContainText('£1,357');
  await expect(ukProfile).toContainText('3 weeks');
  await expect(ukProfile).toContainText('Required evidence');
  const annexDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download .* visa annex PDF/ }).first().click();
  const annexDownload = await annexDownloadPromise;
  expect(annexDownload.suggestedFilename()).toContain('AIGAMERIA_Startup_Visa_Annex_');
  const annexPath = await annexDownload.path();
  const annexBytes = await readFile(annexPath as string);
  expect(annexBytes.subarray(0, 4).toString()).toBe('%PDF');

  await page.locator('.visa-profile summary').nth(1).click();
  const canadaProfile = page.locator('.visa-profile').nth(1);
  await expect(canadaProfile).toContainText('Availability: Paused');
  await expect(canadaProfile).toContainText('Closed to new applicants');
  await expect(canadaProfile).toContainText('CAD $2,495');
  await expect(canadaProfile).toContainText('Official page last updated: 2026-07-21');

  await expect(page.locator('.submission-shell')).toContainText('United Kingdom');
  await expect(page.locator('.submission-shell')).toContainText('Program paused');
  await expectNoHorizontalOverflow(page);
});
