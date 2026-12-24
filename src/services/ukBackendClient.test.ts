import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UkBackendError,
  describeUkBackendError,
  resolveUkBackendConfig,
} from './ukBackendClient';

test('backend mode stays disabled unless public API configuration is explicit', () => {
  const disabled = resolveUkBackendConfig({});
  assert.equal(disabled.enabled, false);
  assert.equal(disabled.baseUrl, '');
  assert.match(disabled.reason, /local prototype mode/i);
});

test('backend mode resolves same-origin and remote API bases without exposing secrets', () => {
  const sameOrigin = resolveUkBackendConfig({ VITE_UK_API_BASE: '/' });
  assert.equal(sameOrigin.enabled, true);
  assert.equal(sameOrigin.baseUrl, '');
  const remote = resolveUkBackendConfig({ VITE_UK_API_BASE: 'https://api.example.test///' });
  assert.equal(remote.enabled, true);
  assert.equal(remote.baseUrl, 'https://api.example.test');
  const cookieMode = resolveUkBackendConfig({}, { serverModeCookie: true });
  assert.equal(cookieMode.enabled, true);
  assert.equal(cookieMode.baseUrl, '');
  const noCookie = resolveUkBackendConfig({}, { serverModeCookie: false });
  assert.equal(noCookie.enabled, false);
});

test('backend errors describe status and code honestly', () => {
  const error = new UkBackendError(409, 'READINESS_BLOCKED', 'Cannot advance workflow');
  assert.match(describeUkBackendError(error), /READINESS_BLOCKED/);
  assert.match(describeUkBackendError(new Error('network down')), /network down/);
});
