import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STARTUP_VISA_PROFILES,
  VISA_VERIFICATION_DATE,
  isOfficialVisaUrl,
  isValidVisaDate,
  validateStartupVisaProfile,
  validateStartupVisaProfiles,
  type StartupVisaProfile,
} from './startupVisaProfiles';

const byId = (id: string): StartupVisaProfile => {
  const profile = STARTUP_VISA_PROFILES.find((item) => item.id === id);
  assert.ok(profile, `Missing profile ${id}`);
  return profile;
};

test('all six visa profiles pass source URL, verification-date and missing-field validation', () => {
  assert.deepEqual(validateStartupVisaProfiles(), []);
  assert.equal(STARTUP_VISA_PROFILES.length, 6);
  for (const profile of STARTUP_VISA_PROFILES) {
    assert.deepEqual(validateStartupVisaProfile(profile), []);
    assert.equal(profile.lastVerified, VISA_VERIFICATION_DATE);
    assert.ok(isValidVisaDate(profile.lastVerified));
    assert.ok(profile.officialUrls.length > 0);
    assert.ok(profile.officialUrls.every((url) => url.startsWith('https://')));
    assert.ok(profile.officialUrls.every(isOfficialVisaUrl));
    assert.ok(profile.governmentFees.length > 0);
    assert.ok(profile.processingTimes.length > 0);
    assert.ok(profile.requiredEvidence.length > 0);
    assert.ok(profile.missingRequirements.length > 0);
    assert.ok(profile.alternativeRoutes.length > 0);
    if (profile.sourceUpdated) {
      assert.ok(isValidVisaDate(profile.sourceUpdated));
      assert.ok(profile.sourceUpdated <= profile.lastVerified);
    }
  }
});

test('validator rejects missing fields, non-official URLs, invalid dates and future source updates', () => {
  const uk = byId('uk-innovator-founder');
  const invalid: StartupVisaProfile = {
    ...uk,
    officialUrls: ['http://www.gov.uk/innovator-founder-visa', 'https://example.com/visa'],
    lastVerified: '22/12/2026',
    governmentFees: [],
    processingTimes: [],
    requiredEvidence: [],
    missingRequirements: [],
    alternativeRoutes: [],
    sourceUpdated: '30/12/2026',
    disclaimer: 'General information only.',
  };
  const issues = validateStartupVisaProfile(invalid);
  assert.ok(issues.some((issue) => issue.includes('lastVerified must be an ISO date')));
  assert.ok(issues.some((issue) => issue.includes('official URL must be https on an official government domain')));
  assert.ok(issues.some((issue) => issue.includes('governmentFees is missing')));
  assert.ok(issues.some((issue) => issue.includes('processingTimes is missing')));
  assert.ok(issues.some((issue) => issue.includes('requiredEvidence is missing')));
  assert.ok(issues.some((issue) => issue.includes('missingRequirements is missing')));
  assert.ok(issues.some((issue) => issue.includes('alternativeRoutes is missing')));
  assert.ok(issues.some((issue) => issue.includes('sourceUpdated must be an ISO date')));
  assert.ok(issues.some((issue) => issue.includes('disclaimer must state it is not legal advice')));
  assert.ok(
    validateStartupVisaProfile({ ...uk, sourceUpdated: '2027-01-01' }).some((issue) =>
      issue.includes('sourceUpdated cannot be after lastVerified')
    )
  );
  assert.equal(isOfficialVisaUrl('https://example.com/visa'), false);
  assert.equal(isOfficialVisaUrl('http://www.gov.uk/innovator-founder-visa'), false);
  assert.equal(isValidVisaDate('2026-02-30'), false);
  assert.equal(isValidVisaDate('2026-12-22'), true);
});

test('validator enforces the official status distinctions for paused, invitation-only and alternative routes', () => {
  const canada = { ...byId('canada-startup-visa'), availability: 'Active' as const, applicationAvailability: 'Open.' };
  const canadaIssues = validateStartupVisaProfiles(
    STARTUP_VISA_PROFILES.map((profile) => (profile.id === canada.id ? canada : profile))
  );
  assert.ok(canadaIssues.some((issue) => issue.includes('Canada profile must be marked availability Paused')));
  assert.ok(canadaIssues.some((issue) => issue.includes('paused and closed to new applicants')));

  const us = { ...byId('us-o1a'), routeType: 'Dedicated startup route' as const, availability: 'Active' as const, alternativeRoutes: ['Only O-1A.'] };
  const usIssues = validateStartupVisaProfiles(
    STARTUP_VISA_PROFILES.map((profile) => (profile.id === us.id ? us : profile))
  );
  assert.ok(usIssues.some((issue) => issue.includes('United States profile must state there is no dedicated startup visa')));
  assert.ok(usIssues.some((issue) => issue.includes('United States profile must be classified as alternative routes only')));
  assert.ok(usIssues.some((issue) => issue.includes('must list IER and O-1A as alternatives')));

  const australia = { ...byId('australia-national-innovation-858'), availability: 'Active' as const, applicationAvailability: 'Apply anytime.' };
  const australiaIssues = validateStartupVisaProfiles(
    STARTUP_VISA_PROFILES.map((profile) => (profile.id === australia.id ? australia : profile))
  );
  assert.ok(australiaIssues.some((issue) => issue.includes('Australia profile must be classified as invitation-only')));
  assert.ok(australiaIssues.some((issue) => issue.includes('Australia profile must state the 60-day application window')));
});

test('official revalidated facts are present for each country profile', () => {
  const uk = byId('uk-innovator-founder');
  assert.ok(uk.governmentFees.join(' ').includes('£1,357'));
  assert.ok(uk.governmentFees.join(' ').includes('£1,693'));
  assert.ok(uk.processingTimes.join(' ').includes('3 weeks'));
  assert.ok(uk.financialRequirements.join(' ').includes('£1,270'));

  const canada = byId('canada-startup-visa');
  assert.equal(canada.availability, 'Paused');
  assert.equal(canada.sourceUpdated, '2026-07-21');
  assert.ok(canada.programStatus.includes('30 June 2026'));
  assert.ok(canada.applicationAvailability.includes('closed to new applicants') || canada.applicationAvailability.includes('Closed to new applicants'));
  assert.ok(canada.governmentFees.join(' ').includes('CAD $2,495'));
  assert.ok(canada.financialRequirements.join(' ').includes('CAD $15,263'));

  const netherlands = byId('netherlands-startup');
  assert.equal(netherlands.availability, 'Active');
  assert.ok(netherlands.governmentFees.join(' ').includes('€423'));
  assert.ok(netherlands.processingTimes.join(' ').includes('90 days'));

  const spain = byId('spain-emprendedores');
  assert.equal(spain.availability, 'Active');
  assert.ok(spain.officialRequirements.join(' ').includes('ENISA'));
  assert.ok(spain.requiredEvidence.join(' ').includes('Tasa Modelo 790'));
  assert.ok(spain.financialRequirements.join(' ').includes('No minimum investment'));

  const us = byId('us-o1a');
  assert.equal(us.routeType, 'No dedicated startup visa');
  assert.equal(us.availability, 'Alternative routes only');
  assert.ok(us.financialRequirements.join(' ').includes('$311,071'));
  assert.ok(us.financialRequirements.join(' ').includes('$124,429'));
  assert.ok(us.financialRequirements.join(' ').includes('$622,142'));
  assert.ok(us.alternativeRoutes.join(' ').includes('O-1A'));

  const australia = byId('australia-national-innovation-858');
  assert.equal(australia.availability, 'Invitation-only');
  assert.equal(australia.sourceUpdated, '2026-11-05');
  assert.ok(australia.governmentFees.join(' ').includes('AUD 6,235'));
  assert.ok(australia.applicationAvailability.includes('60 days'));
  assert.ok(australia.requiredEvidence.join(' ').includes('Form 1000'));
});
