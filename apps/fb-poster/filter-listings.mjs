/**
 * Open-sale lot list for the FB poster addon.
 * Source of truth: GET https://anhungland.com/api/v1/public/listings
 * (`publicCatalogListResponseSchema`). The catalog also includes paused
 * lots; this screen keeps saleStatus DANG_BAN only.
 */

export const PUBLIC_SITE_ORIGIN = 'https://anhungland.com';

export const PUBLIC_LISTING_PATH = '/mua-ban-nha-dat-huyen-nam-sach';

export const PUBLISHED_LISTINGS_URL = `${PUBLIC_SITE_ORIGIN}/api/v1/public/listings`;

export const OPEN_SALE_STATUS = 'DANG_BAN';

export function listingPublicUrl(listing) {
  const slug = encodeURIComponent(String(listing.slug || '').trim());
  return `${PUBLIC_SITE_ORIGIN}${PUBLIC_LISTING_PATH}/${slug}`;
}

/** Fold case and Vietnamese diacritics so "chua thuong" matches "Chùa Thượng". */
export function foldSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

export function parseOpenListings(payload) {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.items)) {
    throw new Error('Published listing list is missing items');
  }
  return payload.items.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    if (item.saleStatus !== OPEN_SALE_STATUS) return false;
    return (
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      item.title.trim() &&
      typeof item.slug === 'string' &&
      item.slug.trim()
    );
  });
}

/**
 * Filter the already-fetched open-sale list. Each whitespace-separated word
 * must appear in the lot name or address.
 */
export function filterOpenListings(listings, query) {
  const tokens = foldSearchText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return listings.slice();
  return listings.filter((listing) => {
    const haystack = foldSearchText([listing.title, listing.location].join('\n'));
    return tokens.every((token) => haystack.includes(token));
  });
}
