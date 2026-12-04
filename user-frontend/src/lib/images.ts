const UPLOAD = "/image/upload/";

/** Insert Cloudinary transforms so cards/PDP load a smaller AVIF, not the original file. */
export function productImageSrc(url: string | undefined, width = 800): string {
  if (!url) return "";
  const index = url.indexOf(UPLOAD);
  if (index === -1) return url;
  const after = url.slice(index + UPLOAD.length);
  if (/^(f_|q_|w_|c_|e_)/.test(after)) return url;
  return `${url.slice(0, index + UPLOAD.length)}f_auto,q_auto,c_limit,w_${width}/${after}`;
}

export const PRODUCT_FALLBACK = productImageSrc(
  "https://res.cloudinary.com/cdn-vanna/image/upload/media/vanna-shoes-0001.avif",
  800
);
