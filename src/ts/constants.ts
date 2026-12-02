/**
 * Values shared by several files. Values that only one file needs are declared in that file.
 */

/** Base path of the images in public/img. Respects `base` from vite.config.ts. */
export const IMG_PATH = `${import.meta.env.BASE_URL}img/`;
