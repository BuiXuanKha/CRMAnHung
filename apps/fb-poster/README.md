# Đăng bài FB An Hưng Land

Chrome MV3 — màn đầu chỉ **đọc lô đang bán** trên [anhungland.com](https://anhungland.com) và lọc bằng một ô tìm.

Addon này **tách** khỏi extension CRM Messenger (`apps/extension`). Chưa đăng lên Facebook, chưa token Page, chưa nút xuất bản.

## Tải bản zip

Tên file tải về có số version. Bản hiện tại là **0.2.0**.

Trên GitHub (nhánh `main`), tải:

[`release/an-hung-land-fb-poster-0.2.0.zip`](release/an-hung-land-fb-poster-0.2.0.zip)

URL đầy đủ:

`https://github.com/BuiXuanKha/CRMAnHung/raw/main/apps/fb-poster/release/an-hung-land-fb-poster-0.2.0.zip`

Header web «Đăng bài FB An Hưng Land» lấy `version` từ `manifest.json` (một nguồn) nên href đổi theo khi bump version và build lại web. **Link trong README này là chuỗi tĩnh** — khi sửa `version` trong `manifest.json`, phải sửa href ở mục này cho đúng tên `an-hung-land-fb-poster-<version>.zip`.

Không tạo và không đưa link file `…-latest.zip`.

Dev trong repo: `pnpm fb-poster:zip` tạo `release/an-hung-land-fb-poster-<version>.zip`.

## Cài trên Chrome

1. Tải zip ở trên (hoặc bấm **Đăng bài FB An Hưng Land** trên header anhungland.com sau khi bản web đã deploy).
2. Giải nén. Thư mục giải nén phải có `manifest.json`.
3. Mở `chrome://extensions`.
4. Bật **Developer mode**.
5. **Load unpacked** → chọn thư mục vừa giải nén (trong repo: `apps/fb-poster`).
6. Bấm icon addon. Popup tải `GET https://anhungland.com/api/v1/public/listings` và chỉ hiện lô `saleStatus` `DANG_BAN`.
7. Ô **Tìm theo tên hoặc địa chỉ** lọc danh sách đã tải (không phân biệt hoa thường và dấu). Không gọi lại API khi gõ.

Sửa file xong: Reload addon trên `chrome://extensions`.

## API

Chỉ đọc, không JWT:

| | |
|--|--|
| `GET /api/v1/public/listings` | `{ items: [...] }` lô đã đăng. Addon giữ mỗi lô `saleStatus === DANG_BAN`. |

Mỗi dòng: tên lô (mở `/mua-ban-nha-dat-huyen-nam-sach/{slug}` trên anhungland.com) và địa chỉ.
