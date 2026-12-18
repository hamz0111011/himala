import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  adminLoginSchema,
  memberLoginSchema,
  changeAdminPasswordSchema,
  memberRegisterSchema,
  validateWithZod,
} from '../src/lib/validation.js';

describe('Zod validation schemas', () => {
  it('validates admin login input', () => {
    const ok = validateWithZod(adminLoginSchema, { username: ' admin ', password: 'secret' });
    assert.equal(ok.errorResponse, null);
    assert.equal(ok.data.username, 'admin');

    const fail = validateWithZod(adminLoginSchema, { username: '', password: 'secret' });
    assert.equal(fail.data, null);
    assert.equal(fail.errorResponse.status, 400);
  });

  it('validates member login email format', () => {
    const fail = validateWithZod(memberLoginSchema, { email: 'bukan-email', password: '123' });
    assert.equal(fail.data, null);
    assert.equal(fail.errorResponse.status, 400);

    const ok = validateWithZod(memberLoginSchema, { email: 'user@example.com', password: '123' });
    assert.equal(ok.errorResponse, null);
  });

  it('enforces password length & confirmation on changeAdminPasswordSchema', () => {
    const shortPw = validateWithZod(changeAdminPasswordSchema, {
      currentPassword: 'old',
      newPassword: '123',
      confirmPassword: '123',
    });
    assert.equal(shortPw.errorResponse.status, 400);

    const mismatch = validateWithZod(changeAdminPasswordSchema, {
      currentPassword: 'old',
      newPassword: 'newpassword123',
      confirmPassword: 'different123',
    });
    assert.equal(mismatch.errorResponse.status, 400);

    const ok = validateWithZod(changeAdminPasswordSchema, {
      currentPassword: 'old',
      newPassword: 'newpassword123',
      confirmPassword: 'newpassword123',
    });
    assert.equal(ok.errorResponse, null);
  });

  it('validates member registration schema', () => {
    const ok = validateWithZod(memberRegisterSchema, {
      full_name: 'Budi Santoso',
      email: 'budi@example.com',
      password: 'password123',
      confirm_password: 'password123',
    });
    assert.equal(ok.errorResponse, null);
    assert.equal(ok.data.full_name, 'Budi Santoso');
  });
});
