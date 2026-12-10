import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveBackendBaseUrl,
  resolveVoiceBackendBaseUrl,
} from './portfolioChatApi';

test('resolveBackendBaseUrl strips trailing slashes from explicit URLs', () => {
  assert.equal(
    resolveBackendBaseUrl('https://api.naveenlakmal.me/', {
      isDev: false,
      origin: 'https://naveenlakmal.me',
    }),
    'https://api.naveenlakmal.me',
  );
  assert.equal(
    resolveBackendBaseUrl('http://localhost:3000///', { isDev: true }),
    'http://localhost:3000',
  );
});

test('resolveBackendBaseUrl prepends https:// to bare hostnames', () => {
  assert.equal(
    resolveBackendBaseUrl('api.naveenlakmal.me', {
      isDev: false,
      origin: 'https://naveenlakmal.me',
      protocol: 'https:',
    }),
    'https://api.naveenlakmal.me',
  );
  assert.equal(
    resolveBackendBaseUrl('api.naveenlakmal.me/', {
      isDev: false,
      origin: 'https://naveenlakmal.me',
    }),
    'https://api.naveenlakmal.me',
  );
});

test('resolveBackendBaseUrl prepends http:// to bare localhost hostnames', () => {
  assert.equal(
    resolveBackendBaseUrl('localhost:3000', { isDev: true }),
    'http://localhost:3000',
  );
});

test('resolveBackendBaseUrl supports protocol-relative URLs and relative proxy paths', () => {
  assert.equal(
    resolveBackendBaseUrl('//api.naveenlakmal.me/', {
      isDev: false,
      protocol: 'https:',
    }),
    'https://api.naveenlakmal.me',
  );
  assert.equal(
    resolveBackendBaseUrl('/backend/', {
      isDev: false,
      origin: 'https://naveenlakmal.me',
    }),
    '/backend',
  );
});

test('resolveBackendBaseUrl falls back to localhost in dev and origin in production when unset', () => {
  assert.equal(
    resolveBackendBaseUrl(undefined, {
      isDev: true,
      origin: 'http://localhost:3001',
    }),
    'http://localhost:3000',
  );
  assert.equal(
    resolveBackendBaseUrl('   ', {
      isDev: false,
      origin: 'https://naveenlakmal.me',
    }),
    'https://naveenlakmal.me',
  );
});

test('resolveBackendBaseUrl returns empty string for cross-origin targets in dev so Vite proxy handles cookies', () => {
  assert.equal(
    resolveBackendBaseUrl('http://api.naveenlakmal.me/', {
      isDev: true,
      origin: 'http://localhost:3001',
    }),
    '',
  );
  assert.equal(
    resolveBackendBaseUrl('https://api.naveenlakmal.me/', {
      isDev: true,
      origin: 'http://localhost:3001',
    }),
    '',
  );
  assert.equal(
    resolveBackendBaseUrl('api.naveenlakmal.me', {
      isDev: true,
      origin: 'http://localhost:3001',
    }),
    '',
  );
  assert.equal(
    resolveBackendBaseUrl('http://localhost:3000/', {
      isDev: true,
      origin: 'http://127.0.0.1:3001',
    }),
    '',
  );
  assert.equal(
    resolveBackendBaseUrl('http://api.naveenlakmal.me/', {
      isDev: true,
    }),
    'http://api.naveenlakmal.me',
  );
});

test('resolveVoiceBackendBaseUrl resolves dedicated Voice Backend URLs in dev and production', () => {
  assert.equal(
    resolveVoiceBackendBaseUrl('http://localhost:3002/', {
      isDev: true,
      origin: 'http://localhost:3001',
    }),
    'http://localhost:3002',
  );
  assert.equal(
    resolveVoiceBackendBaseUrl('http://localhost:3002/', {
      isDev: true,
      origin: 'http://127.0.0.1:3001',
    }),
    'http://localhost:3002',
  );
  assert.equal(
    resolveVoiceBackendBaseUrl(undefined, {
      isDev: true,
      origin: 'http://localhost:3001',
    }),
    'http://localhost:3002',
  );
  assert.equal(
    resolveVoiceBackendBaseUrl('https://voice.naveenlakmal.me/', {
      isDev: false,
      origin: 'https://naveenlakmal.me',
    }),
    'https://voice.naveenlakmal.me',
  );
  assert.equal(
    resolveVoiceBackendBaseUrl(undefined, {
      isDev: false,
      origin: 'https://naveenlakmal.me',
      fallbackBaseUrl: 'https://api.naveenlakmal.me',
    }),
    'https://api.naveenlakmal.me',
  );
});
