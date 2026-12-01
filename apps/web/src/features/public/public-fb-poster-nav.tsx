import fbPosterManifest from '../../../../fb-poster/manifest.json';

/**
 * Chrome addon zip for the public header.
 * Filename includes apps/fb-poster/manifest.json version so the saved
 * file is an-hung-land-fb-poster-<version>.zip (not latest.zip).
 * The addon README repeats this URL as a static string — update that
 * href when the manifest version changes.
 */
const FB_POSTER_VERSION = String(fbPosterManifest.version || '0.0.0').trim();

export const FB_POSTER_ZIP_NAME = `an-hung-land-fb-poster-${FB_POSTER_VERSION}.zip`;

export const FB_POSTER_DOWNLOAD_URL = `https://github.com/BuiXuanKha/CRMAnHung/raw/main/apps/fb-poster/release/${FB_POSTER_ZIP_NAME}`;

export function PublicFbPosterNavLink() {
  return (
    <a href={FB_POSTER_DOWNLOAD_URL} download={FB_POSTER_ZIP_NAME}>
      Đăng bài FB An Hưng Land
    </a>
  );
}
