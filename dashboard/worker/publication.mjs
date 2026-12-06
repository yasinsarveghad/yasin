import {articleUploads, ContentError} from './content.mjs';
import {mediaId} from './media.mjs';

const publishedOrigin = 'https://yasin.titanaraino.chatgpt.site';

async function publicRequest(path, {body, type = 'application/json'}, env) {
  try {
    const response = await fetch(publishedOrigin + path, {
      method: 'PUT', redirect: 'error', body,
      headers: {'content-type': type, authorization: 'Bearer ' + env.CMS_PUBLISH_KEY},
      signal: AbortSignal.timeout(12000),
    });
    if (response.ok && response.headers.get('content-type')?.startsWith('application/json')) {
      const result = await response.json();
      if (result.ok === true) return;
    }
    throw new Error('Public API did not accept the write');
  } catch {
    throw new ContentError('The public site did not confirm the update. Your draft is safe. Retry publication to check again.', 502);
  }
}

async function releaseImage(source, env) {
  if (!source?.startsWith('/media/')) return source;
  const id = source.slice('/media/'.length);
  if (!mediaId.test(id)) throw new ContentError('One of these images has an invalid address.');
  const object = await env.MEDIA.get(id);
  if (!object) throw new ContentError('One of these uploaded images is missing.', 409);
  await publicRequest('/cms/media/' + id, {type: object.httpMetadata?.contentType, body: await object.arrayBuffer()}, env);
  return '/cms/media/' + id;
}

export async function publish(record, env) {
  const {data} = record;
  if (data) {
    const inline = record.kind === 'articles' ? articleUploads(data) : [];
    const images = new Map();
    for (const source of new Set([data.cover, ...data.gallery, ...inline])) {
      images.set(source, await releaseImage(source, env));
    }
    record = {...record, data: {...data, cover:images.get(data.cover), gallery:data.gallery.map(source => images.get(source))}};
  }
  await publicRequest('/cms/content', {body: JSON.stringify(record)}, env);
}
