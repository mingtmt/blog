import { filterVisiblePosts, sortPosts, type PostEntry } from './posts.ts';

export const BLOCKS_PER_TOMATO = 154;

export interface PostBlockInfo {
  postNumber: number;
  blockNumber: number;
  tomatoNumber: number;
}

export interface TomatoProgress {
  totalPublished: number;
  completedTomatoes: number;
  currentTomato: number;
  ripenedBlocks: number;
}

export interface AssignedBlocks<T extends PostEntry> {
  progress: TomatoProgress;
  byId: Map<string, PostBlockInfo>;
  previousById: Map<string, T>;
}

export function getBlockInfo(postNumber: number): PostBlockInfo {
  if (!Number.isInteger(postNumber) || postNumber < 1) {
    throw new RangeError(`postNumber must be a positive integer, got ${postNumber}`);
  }
  const zeroBased = postNumber - 1;
  return {
    postNumber,
    blockNumber: (zeroBased % BLOCKS_PER_TOMATO) + 1,
    tomatoNumber: Math.floor(zeroBased / BLOCKS_PER_TOMATO) + 1,
  };
}

export function getTomatoProgress(totalPublished: number): TomatoProgress {
  if (!Number.isInteger(totalPublished) || totalPublished < 0) {
    throw new RangeError(`totalPublished must be a non-negative integer, got ${totalPublished}`);
  }
  if (totalPublished === 0) {
    return {
      totalPublished: 0,
      completedTomatoes: 0,
      currentTomato: 1,
      ripenedBlocks: 0,
    };
  }
  const completedTomatoes = Math.floor((totalPublished - 1) / BLOCKS_PER_TOMATO);
  return {
    totalPublished,
    completedTomatoes,
    currentTomato: completedTomatoes + 1,
    ripenedBlocks: ((totalPublished - 1) % BLOCKS_PER_TOMATO) + 1,
  };
}

/**
 * Assigns post, block, and tomato numbers to published posts only (drafts are
 * always ignored so dev and production share the same numbering).
 *
 * Numbering runs oldest first, with publishedAt ties in the exact reverse order
 * of `sortPosts`. The previous-post map also skips drafts.
 */
export function assignPostBlocks<T extends PostEntry>(
  posts: readonly T[],
): AssignedBlocks<T> {
  const publishedNewestFirst = sortPosts(filterVisiblePosts(posts, false));
  const total = publishedNewestFirst.length;
  const byId = new Map<string, PostBlockInfo>();
  const previousById = new Map<string, T>();

  for (let i = 0; i < total; i++) {
    const post = publishedNewestFirst[i];
    const postNumber = total - i;
    byId.set(post.id, getBlockInfo(postNumber));
    const older = publishedNewestFirst[i + 1];
    if (older) {
      previousById.set(post.id, older);
    }
  }

  return {
    progress: getTomatoProgress(total),
    byId,
    previousById,
  };
}
