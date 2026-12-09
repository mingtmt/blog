import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  filterVisiblePosts,
  formatPostDate,
  shouldShowUpdatedAt,
  sortPosts,
  type PostEntry,
} from './posts.ts';

function makePost(overrides: {
  id: string;
  title: string;
  publishedAt: string;
  updatedAt?: string;
  draft?: boolean;
}): PostEntry {
  return {
    id: overrides.id,
    data: {
      title: overrides.title,
      publishedAt: new Date(overrides.publishedAt),
      updatedAt: overrides.updatedAt ? new Date(overrides.updatedAt) : undefined,
      description: `Description for ${overrides.title}`,
      draft: overrides.draft ?? false,
    },
  };
}

describe('filterVisiblePosts', () => {
  const posts = [
    makePost({ id: 'a', title: 'Published', publishedAt: '2026-12-01', draft: false }),
    makePost({ id: 'b', title: 'Draft', publishedAt: '2026-12-02', draft: true }),
  ];

  it('includes drafts in dev mode', () => {
    const result = filterVisiblePosts(posts, true);
    assert.deepEqual(
      result.map((p) => p.id),
      ['a', 'b'],
    );
  });

  it('excludes drafts in production mode', () => {
    const result = filterVisiblePosts(posts, false);
    assert.deepEqual(
      result.map((p) => p.id),
      ['a'],
    );
  });
});

describe('sortPosts', () => {
  it('sorts newest publishedAt first without mutating input', () => {
    const posts = [
      makePost({ id: 'old', title: 'Old', publishedAt: '2026-11-01' }),
      makePost({ id: 'new', title: 'New', publishedAt: '2026-12-09' }),
      makePost({ id: 'mid', title: 'Mid', publishedAt: '2026-12-01' }),
    ];

    const sorted = sortPosts(posts);
    assert.deepEqual(
      sorted.map((p) => p.id),
      ['new', 'mid', 'old'],
    );
    assert.deepEqual(
      posts.map((p) => p.id),
      ['old', 'new', 'mid'],
    );
  });

  it('breaks publishedAt ties by title using Vietnamese locale order', () => {
    const posts = [
      makePost({ id: 'c', title: 'Đường đi', publishedAt: '2026-12-09' }),
      makePost({ id: 'a', title: 'Bài hai', publishedAt: '2026-12-09' }),
      makePost({ id: 'b', title: 'Bài một', publishedAt: '2026-12-09' }),
    ];

    const sorted = sortPosts(posts);
    assert.deepEqual(
      sorted.map((p) => p.id),
      ['a', 'b', 'c'],
    );
  });
});

describe('formatPostDate', () => {
  it('formats dates in Vietnamese long form', () => {
    assert.equal(formatPostDate(new Date('2026-12-09')), '9 tháng 12, 2026');
    assert.equal(formatPostDate(new Date('2026-01-05')), '5 tháng 1, 2026');
  });
});

describe('shouldShowUpdatedAt', () => {
  const published = new Date('2026-12-09');

  it('returns true only when updatedAt is strictly after publishedAt', () => {
    assert.equal(shouldShowUpdatedAt(published, new Date('2026-12-10')), true);
  });

  it('returns false when updatedAt is missing, equal to, or earlier than publishedAt', () => {
    assert.equal(shouldShowUpdatedAt(published, undefined), false);
    assert.equal(shouldShowUpdatedAt(published, new Date('2026-12-09')), false);
    assert.equal(shouldShowUpdatedAt(published, new Date('2026-12-08')), false);
  });
});
