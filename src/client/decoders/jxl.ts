import createJxl from '@jsquash/jxl/codec/dec/jxl_dec.js';
import wasmBinary from '@jsquash/jxl/codec/dec/jxl_dec.wasm';
import { serveDecoder } from './shared';

serveDecoder(async (input) => {
  const lib = await createJxl({ wasmBinary: wasmBinary.slice().buffer, noInitialRun: true });
  const image = lib.decode(input);
  if (!image) throw new Error('Decode failed');
  return { width: image.width, height: image.height, pixels: new Uint8ClampedArray(image.data) };
});
