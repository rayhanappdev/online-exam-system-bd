'use strict';
/** Tiny zero-dependency router with :param segments. */
function createRouter() {
  const routes = [];
  function add(method, pattern, handler) {
    const keys = [];
    const regex = new RegExp(`^${pattern.replace(/:[^/]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)'; })}$`);
    routes.push({ method, pattern, regex, keys, handler });
  }
  return {
    get: (p, h) => add('GET', p, h),
    post: (p, h) => add('POST', p, h),
    put: (p, h) => add('PUT', p, h),
    patch: (p, h) => add('PATCH', p, h),
    delete: (p, h) => add('DELETE', p, h),
    match(method, pathname) {
      for (const route of routes) {
        if (route.method !== method) continue;
        const found = route.regex.exec(pathname);
        if (found) {
          const params = {};
          route.keys.forEach((key, i) => { params[key] = decodeURIComponent(found[i + 1]); });
          return { handler: route.handler, params };
        }
      }
      return null;
    },
    list: () => routes.map((r) => `${r.method} ${r.pattern}`),
  };
}
module.exports = { createRouter };
