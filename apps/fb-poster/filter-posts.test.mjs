import assert from 'node:assert/strict';
import test from 'node:test';
import {
  categoryLabel,
  filterPublishedPosts,
  parsePublishedPostList,
  postPublicUrl,
} from './filter-posts.mjs';

const posts = [
  {
    id: '1',
    title: '5 việc nên làm khi đi xem đất Nam Sách',
    slug: '5-viec-nen-lam-khi-di-xem-dat-nam-sach',
    category: 'kinh-nghiem',
    excerpt: 'Năm việc thực tế khi đi xem đất',
  },
  {
    id: '2',
    title: 'Dự án Tây Nam Sách',
    slug: 'du-an-tay-nam-sach',
    category: 'du-an',
    excerpt: 'Khu đô thị phía tây',
  },
];

test('category labels match the public site', () => {
  assert.equal(categoryLabel('kien-thuc'), 'Kiến thức');
  assert.equal(categoryLabel('chinh-sach'), 'Chính sách bảo mật');
  assert.equal(categoryLabel('unknown'), 'unknown');
});

test('public url points at the published article', () => {
  assert.equal(
    postPublicUrl(posts[0]),
    'https://anhungland.com/kinh-nghiem/5-viec-nen-lam-khi-di-xem-dat-nam-sach',
  );
});

test('empty search returns every published post', () => {
  assert.deepEqual(filterPublishedPosts(posts, '   '), posts);
});

test('search matches title, excerpt, and category without diacritics', () => {
  assert.deepEqual(
    filterPublishedPosts(posts, 'xem dat').map((post) => post.id),
    ['1'],
  );
  assert.deepEqual(
    filterPublishedPosts(posts, 'kien thuc').map((post) => post.id),
    [],
  );
  assert.deepEqual(
    filterPublishedPosts(posts, 'kinh nghiem').map((post) => post.id),
    ['1'],
  );
  assert.deepEqual(
    filterPublishedPosts(posts, 'tay nam').map((post) => post.id),
    ['2'],
  );
});

test('every word must match', () => {
  assert.deepEqual(filterPublishedPosts(posts, 'xem du an'), []);
});

test('parser keeps published rows and rejects a bad payload', () => {
  const parsed = parsePublishedPostList({
    items: [posts[0], { title: 'thiếu slug' }, null],
  });
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].id, '1');
  assert.throws(() => parsePublishedPostList({ posts }), /missing items/);
});
