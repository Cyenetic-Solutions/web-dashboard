import { describe, expect, it } from 'vitest';
import { validateMediaFile } from './media';

describe('validateMediaFile', () => {
  it('accepts whitelisted image types within size limit', () => {
    const file = new File([new Uint8Array([1, 2, 3])], 'cover.png', { type: 'image/png' });
    expect(validateMediaFile(file, 'blog-cover')).toBeNull();
  });

  it('rejects empty files, wrong types, and mismatched extensions', () => {
    const empty = new File([], 'empty.png', { type: 'image/png' });
    expect(validateMediaFile(empty, 'blog-cover')).toBe('File cannot be empty.');

    const script = new File(['alert(1)'], 'evil.html', { type: 'text/html' });
    expect(validateMediaFile(script, 'blog-cover')).toContain('Allowed formats for blog-cover');

    const disguised = new File([new Uint8Array([1, 2])], 'fake.exe', { type: 'image/png' });
    expect(validateMediaFile(disguised, 'blog-cover')).toBe('File extension .exe is not allowed for blog-cover.');
  });

  it('enforces purpose-specific size limits', () => {
    const big = new File([new Uint8Array(6 * 1024 * 1024)], 'big.png', { type: 'image/png' });
    expect(validateMediaFile(big, 'blog-cover')).toBe('Files for blog-cover must be 5 MB or smaller.');
  });
});
