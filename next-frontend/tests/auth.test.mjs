import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { verifyAdmin, verifyMember } from '../src/lib/auth.js';

function makeRequest(authHeader) {
  const headers = new Headers();
  if (authHeader) headers.set('authorization', authHeader);
  return new Request('http://localhost:3000/api/test', { headers });
}

describe('Auth JWT helpers', () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test_secret_key_for_unit_tests_32chars';
  });

  afterEach(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  it('verifyAdmin returns payload for valid admin token', () => {
    const token = jwt.sign({ id: 1, username: 'admin', role: 'admin' }, process.env.JWT_SECRET);
    const payload = verifyAdmin(makeRequest(`Bearer ${token}`));
    assert.equal(payload.id, 1);
    assert.equal(payload.role, 'admin');
  });

  it('verifyAdmin rejects missing token, invalid token, and member token', () => {
    assert.equal(verifyAdmin(makeRequest()), null);
    assert.equal(verifyAdmin(makeRequest('Bearer invalid.token.here')), null);

    const memberToken = jwt.sign({ id: 2, email: 'a@b.com', role: 'member' }, process.env.JWT_SECRET);
    assert.equal(verifyAdmin(makeRequest(`Bearer ${memberToken}`)), null);
  });

  it('verifyAdmin returns null when JWT_SECRET is missing', () => {
    const token = jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET);
    delete process.env.JWT_SECRET;
    assert.equal(verifyAdmin(makeRequest(`Bearer ${token}`)), null);
  });

  it('verifyMember returns payload for valid member token and rejects admin token', () => {
    const memberToken = jwt.sign({ id: 5, email: 'm@example.com', role: 'member' }, process.env.JWT_SECRET);
    const payload = verifyMember(makeRequest(`Bearer ${memberToken}`));
    assert.equal(payload.id, 5);
    assert.equal(payload.role, 'member');

    const adminToken = jwt.sign({ id: 1, username: 'admin', role: 'admin' }, process.env.JWT_SECRET);
    assert.equal(verifyMember(makeRequest(`Bearer ${adminToken}`)), null);
  });
});
