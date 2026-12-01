/**
 * Published-post list for the FB poster addon.
 * Source of truth: GET https://anhungland.com/api/v1/public/posts
 * (`publicGuestPostListResponseSchema`). Category labels match
 * `PUBLIC_POST_CATEGORY_LABELS` in packages/shared/src/enums.ts.
 */

export const PUBLIC_SITE_ORIGIN = 'https://anhungland.com';

export const PUBLISHED_POSTS_URL = `${PUBLIC_SITE_ORIGIN}/api/v1/public/posts`;

export const PUBLIC_POST_CATEGORY_LABELS = {
  'tin-tuc': 'Tin tức',
  'du-an': 'Dự án',
  'kien-thuc': 'Kiến thức',
  'kinh-nghiem': 'Kinh nghiệm',
  'lien-he': 'Liên hệ',
  'chinh-sach': 'Chính sách bảo mật',
};

export function categoryLabel(category) {
  const key = String(category || '').trim();
  return PUBLIC_POST_CATEGORY_LABELS[key] || key;
}

export function postPublicUrl(post) {
  const category = encodeURIComponent(String(post.category || '').trim());
  const slug = encodeURIComponent(String(post.slug || '').trim());
  return `${PUBLIC_SITE_ORIGIN}/${category}/${slug}`;
}

/** Fold case and Vietnamese diacritics so search matches "kien thuc" and "Kiến thức". */
export function foldSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

export function parsePublishedPostList(payload) {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.items)) {
    throw new Error('Published post list is missing items');
  }
  return payload.items.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    return (
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      item.title.trim() &&
      typeof item.slug === 'string' &&
      item.slug.trim() &&
      typeof item.category === 'string' &&
      item.category.trim()
    );
  });
}

/**
 * Filter the already-fetched list. Each whitespace-separated word must appear
 * in the title, excerpt, or category label.
 */
export function filterPublishedPosts(posts, query) {
  const tokens = foldSearchText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return posts.slice();
  return posts.filter((post) => {
    const haystack = foldSearchText(
      [post.title, post.excerpt, categoryLabel(post.category)].join('\n'),
    );
    return tokens.every((token) => haystack.includes(token));
  });
}
