// Google Drive image helpers. A Drive "share" link is an HTML viewer page, not an image, so links are
// normalised to Drive's thumbnail endpoint, which serves the image itself (resized) for files shared as
// "Anyone with the link". The URL is derived from the permanent file ID, so it does not expire.

const ID = '[A-Za-z0-9_-]{20,}';
const PATTERNS = [
  new RegExp(`^(${ID})$`), // bare file ID
  new RegExp(`drive\\.google\\.com/file/d/(${ID})`), // https://drive.google.com/file/d/<id>/view
  new RegExp(`drive\\.google\\.com/(?:open|uc|thumbnail)\\?(?:.*&)?id=(${ID})`), // ?id=<id>
  new RegExp(`drive\\.usercontent\\.google\\.com/.*[?&]id=(${ID})`),
  new RegExp(`lh3\\.googleusercontent\\.com/d/(${ID})`),
];

export const DRIVE_IMAGE_WIDTH = 1600;

/** Returns the Drive file ID contained in a link or bare ID, or null for any other URL. */
export function extractDriveFileId(input) {
  const s = String(input || '').trim();
  for (const re of PATTERNS) {
    const m = s.match(re);
    if (m) return m[1];
  }
  return null;
}

/** Stable, embeddable image URL for a Drive file. */
export const driveImageUrl = (fileId, width = DRIVE_IMAGE_WIDTH) => `https://drive.google.com/thumbnail?id=${fileId}&sz=w${width}`;

/**
 * Checks that Google serves the file as an image to anonymous visitors (i.e. it is shared as
 * "Anyone with the link"). Only the fixed Drive host is contacted, never an arbitrary URL.
 * Resolves to { ok, reason }. Network failures are reported, not thrown.
 */
export async function checkDriveImage(fileId, { timeoutMs = 8000 } = {}) {
  try {
    const res = await fetch(driveImageUrl(fileId, 64), { redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
    const type = res.headers.get('content-type') || '';
    await res.body?.cancel?.();
    if (res.ok && type.startsWith('image/')) return { ok: true };
    return { ok: false, reason: res.status === 404 ? 'not-found' : 'not-public' };
  } catch {
    return { ok: false, reason: 'unreachable' };
  }
}
