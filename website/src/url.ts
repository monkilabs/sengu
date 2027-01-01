/** A path on this site, from its root: url('manifesto/') is /manifesto/. */
export const url = (path = '') => import.meta.env.BASE_URL.replace(/\/?$/, '/') + path;

export const REPO = 'https://github.com/monkilabs/sengu';
export const NPM = 'https://www.npmjs.com/package/@monkilabs/sengu';
