/** A path on this site, under the base GitHub Pages serves it at: url('manifesto/') is /sengu/manifesto/. */
export const url = (path = '') => import.meta.env.BASE_URL.replace(/\/?$/, '/') + path;

export const REPO = 'https://github.com/monkilabs/sengu';
export const NPM = 'https://www.npmjs.com/package/@monkilabs/sengu';
