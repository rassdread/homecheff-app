import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isPersistedProductImageUrl } from './upload';

describe('isPersistedProductImageUrl', () => {
  it('accepts a url the upload route confirmed', () => {
    assert.equal(
      isPersistedProductImageUrl('https://example.public.blob.vercel-storage.com/photo.png'),
      true,
    );
    assert.equal(isPersistedProductImageUrl('data:image/png;base64,abc'), true);
  });

  it('rejects a local preview and a failed upload', () => {
    assert.equal(isPersistedProductImageUrl('blob:http://127.0.0.1:3321/uuid'), false);
    assert.equal(isPersistedProductImageUrl(''), false);
    assert.equal(isPersistedProductImageUrl(null), false);
    assert.equal(isPersistedProductImageUrl('not-a-url'), false);
  });
});
