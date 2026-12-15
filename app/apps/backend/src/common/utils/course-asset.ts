export function courseAsset(file: string): URL {
  const original =
    /^engineering-(anna|imre|[fm][b1-5])-([1-9]|[1-5][0-9]|6[01])\.mp3$/.exec(
      file,
    );
  return original
    ? new URL(
        '../../../../../../kurzus/audio/' +
          original[1] +
          '/' +
          original[2] +
          '.mp3',
        import.meta.url,
      )
    : new URL('../../api/learning/assets/' + file, import.meta.url);
}
