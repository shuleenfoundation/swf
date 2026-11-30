// Shared helpers for the Media Library and the page-builder image picker.
export const ACCEPT = 'image/jpeg,image/png,image/webp';
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_BYTES = 5 * 1024 * 1024;

export const formatBytes = (n) => (!n ? '—' : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`);
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

/** Client-side check before uploading (the server re-validates the actual file bytes). */
export function fileProblem(file) {
  if (!ALLOWED_TYPES.includes(file.type)) return `${file.name}: only JPG, PNG and WebP images are supported.`;
  if (file.size > MAX_BYTES) return `${file.name}: images must be 5 MB or smaller (this one is ${formatBytes(file.size)}).`;
  return null;
}

/** Uploads files one by one; returns { done: [...media], failed: [...messages] }. */
export async function uploadFiles(api, files, { folder, onProgress } = {}) {
  const done = [];
  const failed = [];
  let i = 0;
  for (const file of files) {
    i += 1;
    onProgress?.(i, files.length, file.name);
    const problem = fileProblem(file);
    if (problem) { failed.push(problem); continue; }
    try {
      const res = await api.upload('/cms/media/upload', file, { query: { folder: folder || 'General' } });
      done.push(res.data);
    } catch (err) {
      failed.push(`${file.name}: ${err.message}`);
    }
  }
  return { done, failed };
}
