export default {
  fetch(request, env) {
    const incoming = new URL(request.url);
    const target = new URL(env.SITE_ORIGIN);
    if (incoming.origin === target.origin) return new Response('Not found', {status:404});
    target.pathname = incoming.pathname;
    target.search = incoming.search;
    return Response.redirect(target, 308);
  },
};
