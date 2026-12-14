export function rendeles(ment) {
  const muveletek = new Map();
  return kulcs => {
    if (!muveletek.has(kulcs)) {
      // A mentés csak a művelet eltárolása után indul.
      const muvelet = Promise.resolve().then(() => ment(kulcs)).catch(hiba => {
        muveletek.delete(kulcs);
        throw hiba;
      });
      muveletek.set(kulcs, muvelet);
    }
    return muveletek.get(kulcs);
  };
}
