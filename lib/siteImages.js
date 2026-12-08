/** Dummy placeholder used when a local image is missing. */
export function dummyImage(seed, w = 640, h = 480) {
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}
