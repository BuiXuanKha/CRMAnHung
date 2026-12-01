import {
  PUBLISHED_LISTINGS_URL,
  filterOpenListings,
  listingPublicUrl,
  parseOpenListings,
} from './filter-listings.mjs';

const searchInput = document.querySelector('#search');
const statusEl = document.querySelector('#status');
const listEl = document.querySelector('#list');

let listings = [];

function render() {
  const query = searchInput.value;
  const visible = filterOpenListings(listings, query);
  listEl.replaceChildren();

  if (listings.length === 0) {
    statusEl.textContent = 'Chưa có lô đang bán.';
    return;
  }
  if (visible.length === 0) {
    statusEl.textContent = 'Không có lô khớp từ khóa.';
    return;
  }

  statusEl.textContent = query.trim()
    ? `${visible.length} lô khớp`
    : `${visible.length} lô đang bán`;

  for (const listing of visible) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = listingPublicUrl(listing);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = listing.title;

    const address = document.createElement('p');
    address.className = 'meta';
    address.textContent = String(listing.location || '').replace(/\s+/g, ' ').trim();

    item.append(link);
    if (address.textContent) item.append(address);
    listEl.append(item);
  }
}

async function loadListings() {
  statusEl.textContent = 'Đang tải lô đang bán…';
  try {
    const response = await fetch(PUBLISHED_LISTINGS_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    listings = parseOpenListings(await response.json());
    render();
  } catch {
    listings = [];
    listEl.replaceChildren();
    statusEl.textContent = 'Không tải được danh sách lô đang bán.';
  }
}

searchInput.addEventListener('input', render);
loadListings();
