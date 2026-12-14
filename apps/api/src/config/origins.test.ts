import { describe, expect, it } from 'vitest';
import { getAllowedOrigins, isAllowedOrigin } from './origins.js';

describe('web origin allowlist', () => {
  it('combines the primary origin with an explicit comma-separated allowlist', () => {
    const origins = getAllowedOrigins({
      WEB_ORIGIN: 'https://shop.example.com',
      WEB_ORIGINS: 'https://preview.example.com, https://admin.example.com',
    });
    expect([...origins]).toEqual([
      'https://shop.example.com',
      'https://preview.example.com',
      'https://admin.example.com',
    ]);
  });

  it('rejects unlisted origins and malformed origin configuration', () => {
    expect(isAllowedOrigin('https://attacker.example', { WEB_ORIGIN: 'https://shop.example.com' })).toBe(false);
    expect(isAllowedOrigin('https://shop.example.com', { WEB_ORIGIN: 'https://shop.example.com/path' })).toBe(false);
  });
});
