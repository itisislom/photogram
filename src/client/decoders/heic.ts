import createLibheif from 'libheif-js/libheif-wasm/libheif.js';
import wasmBinary from 'libheif-js/libheif-wasm/libheif.wasm';
import { serveDecoder } from './shared';

serveDecoder(async (input) => {
  const lib = createLibheif({ wasmBinary: wasmBinary.slice().buffer });
  const images = new lib.HeifDecoder().decode(new Uint8Array(input));
  const image = images.find((item) => item.is_primary && item.is_primary()) || images[0];
  if (!image) throw new Error('No image');
  const width = image.get_width();
  const height = image.get_height();
  const pixels = new Uint8ClampedArray(width * height * 4);
  await new Promise<void>((resolve, reject) => {
    image.display({ data: pixels, width, height }, (shown) => (shown ? resolve() : reject(new Error('Decode failed'))));
  });
  return { width, height, pixels };
});
