import * as UTIF from 'utif2';
import { serveDecoder } from './shared';

serveDecoder(async (input) => {
  const pages = UTIF.decode(input)
    .filter((page) => page.t256 && page.t257)
    .sort((a, b) => Number(b.t256[0]) * Number(b.t257[0]) - Number(a.t256[0]) * Number(a.t257[0]));
  for (const page of pages) {
    UTIF.decodeImage(input, page);
    if (!page.width || !page.height || !page.data || !page.data.length) continue;
    const rgba = UTIF.toRGBA8(page);
    if (rgba.length < page.width * page.height * 4) continue;
    return {
      width: page.width,
      height: page.height,
      pixels: new Uint8ClampedArray(rgba),
      orientation: Number(page.t274?.[0] || 1),
    };
  }
  throw new Error('No image');
});
