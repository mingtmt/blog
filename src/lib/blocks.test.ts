import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BLOCKS_PER_TOMATO,
  assignPostBlocks,
  getBlockInfo,
  getTomatoProgress,
} from './blocks.ts';
import type { PostEntry } from './posts.ts';

function makePost(overrides: {
  id: string;
  title: string;
  publishedAt: string;
  draft?: boolean;
}): PostEntry {
  return {
    id: overrides.id,
    data: {
      title: overrides.title,
      publishedAt: new Date(overrides.publishedAt),
      description: `Description for ${overrides.title}`,
      draft: overrides.draft ?? false,
    },
  };
}

function makePublishedPosts(count: number): PostEntry[] {
  const posts: PostEntry[] = [];
  const start = Date.UTC(2026, 0, 1);
  for (let i = 1; i <= count; i++) {
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    posts.push(makePost({ id: `post-${i}`, title: `Post ${i}`, publishedAt: date }));
  }
  return posts;
}

describe('getBlockInfo', () => {
  it('maps post numbers to block and tomato numbers', () => {
    assert.deepEqual(getBlockInfo(1), {
      postNumber: 1,
      blockNumber: 1,
      tomatoNumber: 1,
    });
    assert.deepEqual(getBlockInfo(154), {
      postNumber: 154,
      blockNumber: 154,
      tomatoNumber: 1,
    });
    assert.deepEqual(getBlockInfo(155), {
      postNumber: 155,
      blockNumber: 1,
      tomatoNumber: 2,
    });
    assert.deepEqual(getBlockInfo(308), {
      postNumber: 308,
      blockNumber: 154,
      tomatoNumber: 2,
    });
    assert.deepEqual(getBlockInfo(309), {
      postNumber: 309,
      blockNumber: 1,
      tomatoNumber: 3,
    });
  });
});

describe('getTomatoProgress', () => {
  it('handles 0, 1, 154, 155, and 308 published posts', () => {
    assert.equal(BLOCKS_PER_TOMATO, 154);

    assert.deepEqual(getTomatoProgress(0), {
      totalPublished: 0,
      completedTomatoes: 0,
      currentTomato: 1,
      ripenedBlocks: 0,
    });

    assert.deepEqual(getTomatoProgress(1), {
      totalPublished: 1,
      completedTomatoes: 0,
      currentTomato: 1,
      ripenedBlocks: 1,
    });

    // 154 posts: one fully ripe tomato and no small ones
    assert.deepEqual(getTomatoProgress(154), {
      totalPublished: 154,
      completedTomatoes: 0,
      currentTomato: 1,
      ripenedBlocks: 154,
    });

    // 155 posts: one small ripe tomato plus block 1 of tomato 2
    assert.deepEqual(getTomatoProgress(155), {
      totalPublished: 155,
      completedTomatoes: 1,
      currentTomato: 2,
      ripenedBlocks: 1,
    });

    // 308 posts: one small ripe tomato plus fully ripe tomato 2 still on screen
    assert.deepEqual(getTomatoProgress(308), {
      totalPublished: 308,
      completedTomatoes: 1,
      currentTomato: 2,
      ripenedBlocks: 154,
    });
  });
});

describe('assignPostBlocks', () => {
  it('numbers published posts oldest first and ignores drafts', () => {
    const posts = [
      makePost({ id: 'draft-new', title: 'Draft New', publishedAt: '2026-12-20', draft: true }),
      makePost({ id: 'mid', title: 'Mid', publishedAt: '2026-12-10' }),
      makePost({ id: 'old', title: 'Old', publishedAt: '2026-12-01' }),
      makePost({ id: 'draft-mid', title: 'Draft Mid', publishedAt: '2026-12-12', draft: true }),
      makePost({ id: 'new', title: 'New', publishedAt: '2026-12-15' }),
    ];

    const result = assignPostBlocks(posts);

    assert.deepEqual(result.progress, {
      totalPublished: 3,
      completedTomatoes: 0,
      currentTomato: 1,
      ripenedBlocks: 3,
    });

    assert.equal(result.byId.get('old')?.postNumber, 1);
    assert.equal(result.byId.get('mid')?.postNumber, 2);
    assert.equal(result.byId.get('new')?.postNumber, 3);
    assert.equal(result.byId.has('draft-new'), false);
    assert.equal(result.byId.has('draft-mid'), false);

    // Previous post skips drafts
    assert.equal(result.previousById.get('new')?.id, 'mid');
    assert.equal(result.previousById.get('mid')?.id, 'old');
    assert.equal(result.previousById.get('old'), undefined);
    assert.equal(result.previousById.get('draft-new'), undefined);
  });

  it('breaks publishedAt ties in the reverse order of sortPosts', () => {
    // sortPosts orders ties by Vietnamese locale ascending: 'Bài hai', 'Bài một', 'Đường đi'
    // So in oldest-first numbering, 'Đường đi' is #1, 'Bài một' is #2, 'Bài hai' is #3.
    const posts = [
      makePost({ id: 'a', title: 'Bài hai', publishedAt: '2026-12-09' }),
      makePost({ id: 'b', title: 'Bài một', publishedAt: '2026-12-09' }),
      makePost({ id: 'c', title: 'Đường đi', publishedAt: '2026-12-09' }),
    ];

    const result = assignPostBlocks(posts);

    assert.equal(result.byId.get('c')?.postNumber, 1);
    assert.equal(result.byId.get('b')?.postNumber, 2);
    assert.equal(result.byId.get('a')?.postNumber, 3);

    assert.equal(result.previousById.get('a')?.id, 'b');
    assert.equal(result.previousById.get('b')?.id, 'c');
    assert.equal(result.previousById.get('c'), undefined);
  });

  it('computes correct tomato and block numbers at 155 and 308 posts', () => {
    const res155 = assignPostBlocks(makePublishedPosts(155));
    assert.equal(res155.progress.completedTomatoes, 1);
    assert.equal(res155.progress.currentTomato, 2);
    assert.equal(res155.progress.ripenedBlocks, 1);
    assert.deepEqual(res155.byId.get('post-155'), {
      postNumber: 155,
      blockNumber: 1,
      tomatoNumber: 2,
    });

    const res308 = assignPostBlocks(makePublishedPosts(308));
    assert.equal(res308.progress.completedTomatoes, 1);
    assert.equal(res308.progress.currentTomato, 2);
    assert.equal(res308.progress.ripenedBlocks, 154);
    assert.deepEqual(res308.byId.get('post-308'), {
      postNumber: 308,
      blockNumber: 154,
      tomatoNumber: 2,
    });
  });
});
