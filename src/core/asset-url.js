// The static packager fills this table with exact repository paths and storage URLs.
const storedAssets = new Map();

export function assetUrl(path) {
  const file = storedAssets.get(path);
  return file ? location.origin + file.url : path;
}

export async function assetBuffer(path) {
  const response = await fetch(assetUrl(path));
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const file = storedAssets.get(path);
  if (!file?.gzip) return response.arrayBuffer();

  // A proxy can serve either the .gz bytes or an already decoded HTTP response.
  const blob = await response.blob();
  const magic = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  const packed = magic[0] === 0x1f && magic[1] === 0x8b;
  const bytes = packed
    ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : await blob.arrayBuffer();
  if (bytes.byteLength !== file.bytes) throw new Error(`${path}: incomplete asset`);
  return bytes;
}
