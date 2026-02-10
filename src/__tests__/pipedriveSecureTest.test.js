
/* global describe, test, expect */
import { tokenValidator } from '../utils/tokenValidator';

describe('Token Security Utils', () => {
  test('should validate correct token format', () => {
    // Mock 40 char hex string
    const validToken = 'a'.repeat(40);
    const result = tokenValidator.validateToken(validToken);
    expect(result.isValid).toBe(true);
  });

  test('should reject invalid length', () => {
    const shortToken = '12345';
    const result = tokenValidator.validateToken(shortToken);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('40 caracteres');
  });

  test('should reject invalid characters', () => {
    // 'z' is not hex
    const invalidCharToken = 'z'.repeat(40);
    const result = tokenValidator.validateToken(invalidCharToken);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('hexadecimais');
  });

  test('should mask token correctly', () => {
    const token = '1234567890abcdef1234567890abcdef12345678';
    const masked = tokenValidator.maskToken(token);
    expect(masked).toBe('1234...5678');
    expect(masked).not.toContain('abcdef'); // Ensure middle part is hidden
  });
});

// Note: Full component testing with React rendering requires setup with Testing Library
// ensuring the environment supports it. Logic tests above cover the critical security validation.
