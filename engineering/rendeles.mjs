// Kiinduló, szándékosan hibás példa.
export function rendeles(ment) {
  const adatok = new Map();
  return async kulcs => {
    if (adatok.has(kulcs)) return adatok.get(kulcs);
    const rekord = await ment(kulcs);
    adatok.set(kulcs, rekord);
    return rekord;
  };
}
