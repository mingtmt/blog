export interface PostData {
  title: string;
  publishedAt: Date;
  updatedAt?: Date;
  description: string;
  draft: boolean;
}

export interface PostEntry {
  id: string;
  data: PostData;
}

const vietnameseDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function filterVisiblePosts<T extends PostEntry>(
  posts: readonly T[],
  includeDrafts: boolean,
): T[] {
  return includeDrafts ? [...posts] : posts.filter((post) => !post.data.draft);
}

export function sortPosts<T extends PostEntry>(posts: readonly T[]): T[] {
  return [...posts].sort((a, b) => {
    const diff = b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
    if (diff !== 0) {
      return diff;
    }
    return a.data.title.localeCompare(b.data.title, 'vi');
  });
}

export function formatPostDate(date: Date): string {
  return vietnameseDateFormatter.format(date);
}

export function shouldShowUpdatedAt(
  publishedAt: Date,
  updatedAt?: Date,
): updatedAt is Date {
  return updatedAt !== undefined && updatedAt.getTime() > publishedAt.getTime();
}
