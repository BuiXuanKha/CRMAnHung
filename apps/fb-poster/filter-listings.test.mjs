import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterOpenListings,
  listingPublicUrl,
  parseOpenListings,
} from './filter-listings.mjs';

const listings = [
  {
    id: '12',
    title: 'Lô - 12',
    slug: 'lo-12-dau-gia-chua-thuong',
    location: 'Đấu Giá Chùa Thượng, An Châu, Nam Sách, Hải Dương',
    saleStatus: 'DANG_BAN',
    excerpt: 'không dùng excerpt',
  },
  {
    id: '7',
    title: 'Lô đất số 7 tại thôn Chùa Thượng',
    slug: 'lo-dat-so-7-thon-chua-thuong',
    location: 'Thôn Chùa Thượng, An Châu, Nam Sách, Hải Dương',
    saleStatus: 'DANG_BAN',
  },
  {
    id: 'paused',
    title: 'Lô tạm dừng Chùa Thượng',
    slug: 'lo-tam-dung-chua-thuong',
    location: 'Đấu Giá Chùa Thượng, An Châu',
    saleStatus: 'TAM_DUNG',
  },
  {
    id: 'other',
    title: 'Lô Tây Nam Sách',
    slug: 'lo-tay-nam-sach',
    location: 'Tây Nam Sách, Nam Sách, Hải Dương',
    saleStatus: 'DANG_BAN',
  },
];

test('public url is the guest lot page', () => {
  assert.equal(
    listingPublicUrl(listings[0]),
    'https://anhungland.com/mua-ban-nha-dat-huyen-nam-sach/lo-12-dau-gia-chua-thuong',
  );
});

test('parser keeps only lots on sale', () => {
  const parsed = parseOpenListings({
    items: [...listings, { title: 'thiếu slug', saleStatus: 'DANG_BAN' }, null],
  });
  assert.deepEqual(
    parsed.map((row) => row.id),
    ['12', '7', 'other'],
  );
  assert.throws(() => parseOpenListings({ listings }), /missing items/);
});

test('search matches name and address without diacritics', () => {
  const open = parseOpenListings({ items: listings });
  assert.deepEqual(
    filterOpenListings(open, 'chùa thượng').map((row) => row.id),
    ['12', '7'],
  );
  assert.deepEqual(
    filterOpenListings(open, 'CHUA THUONG').map((row) => row.id),
    ['12', '7'],
  );
  assert.deepEqual(filterOpenListings(open, '   '), open);
});

test('search ignores excerpt and requires every word', () => {
  const open = parseOpenListings({
    items: [
      ...listings,
      {
        id: 'excerpt-only',
        title: 'Lô khác',
        slug: 'lo-khac',
        location: 'Nam Sách',
        excerpt: 'Đấu giá Chùa Thượng',
        saleStatus: 'DANG_BAN',
      },
    ],
  });
  assert.deepEqual(filterOpenListings(open, 'excerpt'), []);
  assert.deepEqual(filterOpenListings(open, 'tây chùa').map((row) => row.id), []);
  assert.deepEqual(
    filterOpenListings(open, 'đấu giá chùa').map((row) => row.id),
    ['12'],
  );
});
