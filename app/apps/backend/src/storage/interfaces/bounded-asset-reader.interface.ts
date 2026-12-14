export interface BoundedAssetReader {
  /** Returns null when the object is missing. Size and provider failures reject. */
  read(key: string, maximumBytes: number): Promise<Uint8Array | null>;
}
