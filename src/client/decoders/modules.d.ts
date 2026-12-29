declare module '*.wasm' {
  const bytes: Uint8Array;
  export default bytes;
}

declare module 'libheif-js/libheif-wasm/libheif.js' {
  interface HeifImage {
    is_primary?(): boolean;
    get_width(): number;
    get_height(): number;
    display(
      target: { data: Uint8ClampedArray; width: number; height: number },
      done: (shown: unknown) => void,
    ): void;
  }
  export default function create(options: { wasmBinary: ArrayBuffer }): {
    HeifDecoder: new () => { decode(input: Uint8Array): HeifImage[] };
  };
}

declare module '@jsquash/jxl/codec/dec/jxl_dec.js' {
  export default function create(options: { wasmBinary: ArrayBuffer; noInitialRun: boolean }): Promise<{
    decode(input: ArrayBuffer): { width: number; height: number; data: Uint8ClampedArray } | null;
  }>;
}

declare module 'utif2' {
  interface TiffPage {
    [tag: `t${number}`]: number[];
    width: number;
    height: number;
    data: Uint8Array;
  }
  export function decode(input: ArrayBuffer): TiffPage[];
  export function decodeImage(input: ArrayBuffer, page: TiffPage): void;
  export function toRGBA8(page: TiffPage): Uint8Array;
}
