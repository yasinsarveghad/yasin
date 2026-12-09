import {adminJson, ContentError, sameOrigin} from './content.mjs';

export const mediaLimit = 5 * 1024 * 1024;
export const mediaId = /^[a-f0-9-]{36}\.(?:webp|png|jpg|gif|avif)$/;
const supported = {
  'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/avif': 'avif',
};

export function verifiedImageType(bytes) {
  const text = (offset, end) => String.fromCharCode(...bytes.slice(offset, end));
  if (bytes.length >= 12 && text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP') return 'image/webp';
  if (bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((code, index) => bytes[index] === code)) return 'image/png';
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (['GIF87a', 'GIF89a'].includes(text(0, 6))) return 'image/gif';
  if (text(4, 8) === 'ftyp' && ['avif', 'avis'].includes(text(8, 12))) return 'image/avif';
  return '';
}

const itemFor = row => ({id: row.id, name: row.name, mime: row.mime, size: row.size, url: '/media/' + row.id, createdAt: row.created_at});

export async function mediaRoute(request, env, url) {
  if (url.pathname === '/api/media') {
    if (request.method === 'GET') {
      const {results} = await env.DB.prepare('SELECT * FROM cms_media ORDER BY created_at DESC LIMIT 200').all();
      return adminJson({items: results.map(itemFor)});
    }
    if (request.method !== 'POST') throw new ContentError('This action is unavailable.', 405);
    if (!sameOrigin(request, url)) throw new ContentError('This request must come from the dashboard.', 403);
    if (!env.MEDIA) throw new ContentError('Image uploads need connected storage. Use an existing image URL for now.', 503);
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) throw new ContentError('Choose an image to upload.', 415);
    if (Number(request.headers.get('content-length')) > mediaLimit + 4096) throw new ContentError('Images can be up to 5 MB.', 413);
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) throw new ContentError('Choose an image to upload.');
    if (file.size > mediaLimit) throw new ContentError('Images can be up to 5 MB.', 413);
    const type = verifiedImageType(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
    if (!type || (file.type && file.type !== type)) throw new ContentError('Use a PNG, JPEG, WebP, GIF or AVIF image.', 415);
    const id = crypto.randomUUID() + '.' + supported[type];
    const name = file.name.trim().slice(0, 160) || 'Image';
    const now = new Date().toISOString();
    await env.MEDIA.put(id, file.stream(), {httpMetadata: {contentType: type}});
    try {
      await env.DB.prepare('INSERT INTO cms_media (id, name, mime, size, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, name, type, file.size, now).run();
    } catch (error) {
      await env.MEDIA.delete(id).catch(() => {});
      throw error;
    }
    return adminJson({item: itemFor({id, name, mime: type, size: file.size, created_at: now})}, 201);
  }
  if (!url.pathname.startsWith('/media/')) return null;
  if (!['GET', 'HEAD'].includes(request.method)) throw new ContentError('This action is unavailable.', 405);
  const id = url.pathname.slice('/media/'.length);
  if (!mediaId.test(id)) throw new ContentError('Image not found.', 404);
  const item = await env.MEDIA?.get(id);
  if (!item) throw new ContentError('Image not found.', 404);
  return new Response(request.method === 'HEAD' ? null : item.body, {
    headers: {'cache-control': 'private, no-store', 'content-type': item.httpMetadata?.contentType ?? 'application/octet-stream', 'x-content-type-options': 'nosniff'},
  });
}
