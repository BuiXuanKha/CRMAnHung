import {
  PUBLISHED_POSTS_URL,
  categoryLabel,
  filterPublishedPosts,
  parsePublishedPostList,
  postPublicUrl,
} from './filter-posts.mjs';

const searchInput = document.querySelector('#search');
const statusEl = document.querySelector('#status');
const listEl = document.querySelector('#list');

let posts = [];

function formatPublishedDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });
}

function render() {
  const query = searchInput.value;
  const visible = filterPublishedPosts(posts, query);
  listEl.replaceChildren();

  if (posts.length === 0) {
    statusEl.textContent = 'Chưa có bài đã xuất bản.';
    return;
  }
  if (visible.length === 0) {
    statusEl.textContent = 'Không có bài khớp từ khóa.';
    return;
  }

  statusEl.textContent = query.trim()
    ? `${visible.length} bài khớp`
    : `${visible.length} bài đã đăng`;

  for (const post of visible) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = postPublicUrl(post);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = post.title;

    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = [categoryLabel(post.category), formatPublishedDate(post.publishedAt)]
      .filter(Boolean)
      .join(' · ');

    item.append(link, meta);

    const excerpt = String(post.excerpt || '').replace(/\s+/g, ' ').trim();
    if (excerpt && excerpt !== post.title.trim()) {
      const excerptEl = document.createElement('p');
      excerptEl.className = 'excerpt';
      excerptEl.textContent = excerpt;
      item.append(excerptEl);
    }

    listEl.append(item);
  }
}

async function loadPosts() {
  statusEl.textContent = 'Đang tải bài đã đăng…';
  try {
    const response = await fetch(PUBLISHED_POSTS_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    posts = parsePublishedPostList(await response.json());
    render();
  } catch {
    posts = [];
    listEl.replaceChildren();
    statusEl.textContent = 'Không tải được danh sách bài đã đăng.';
  }
}

searchInput.addEventListener('input', render);
loadPosts();
