export interface DecodedImage {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  orientation?: number;
}

const MAX_PIXELS = 120_000_000;

interface WorkerScope {
  onmessage: ((event: { data: ArrayBuffer }) => void) | null;
  postMessage(message: unknown, transfer?: ArrayBuffer[]): void;
}

export function serveDecoder(decode: (input: ArrayBuffer) => Promise<DecodedImage>): void {
  const scope = globalThis as unknown as WorkerScope;
  scope.onmessage = async (event) => {
    try {
      const image = await decode(event.data);
      if (!image.width || !image.height || image.width * image.height > MAX_PIXELS) throw new Error('Bad size');
      const buffer = image.pixels.buffer as ArrayBuffer;
      scope.postMessage(
        { width: image.width, height: image.height, orientation: image.orientation || 1, buffer },
        [buffer],
      );
    } catch (err) {
      scope.postMessage({ error: String((err as Error)?.message || 'Decode failed') });
    }
  };
}
