export function hashString(input) {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return hash >>> 0;
}

export function rangeFromHash(seedText, min, max) {
  const hash = hashString(seedText);
  const normalized = hash / 0xffffffff;
  return min + normalized * (max - min);
}
