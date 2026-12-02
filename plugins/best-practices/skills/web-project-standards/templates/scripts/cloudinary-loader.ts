'use client';

import type { ImageLoaderProps } from 'next/image';

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const isLocal = process.env.NEXT_PUBLIC_MEDIA_SOURCE === 'local';

/**
 * next/image loader: turns <Image src="site/garden-path" width={800} /> into a
 * Cloudinary URL with automatic format (AVIF/WebP) and quality.
 * `src` is the image's Cloudinary public ID. Paths starting with "/"
 * (files in /public, like the logo) are served as they are.
 * In local mode (development) it reads the photo from public/_media without optimizing it.
 */
export default function cloudinaryLoader({
  src,
  width,
  quality,
}: ImageLoaderProps) {
  // Files in /public (logo, icons): not optimized; the ?w= only silences a Next warning
  if (src.startsWith('/')) return `${src}?w=${width}`;
  if (isLocal) return `/_media/${src}.jpg?w=${width}`;
  if (!cloudName) {
    throw new Error(
      'Missing NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in .env.local (see .env.example)'
    );
  }
  // Resize first; quality and format last, each in its own component (Cloudinary's
  // optimization docs: q_auto and f_auto as the final two components, joined with "/")
  const transforms = [`c_limit,w_${width}`, `q_${quality ?? 'auto'}`, 'f_auto'];
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms.join('/')}/${src}`;
}
