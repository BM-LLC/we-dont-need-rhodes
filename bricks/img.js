// Brick: img — decode an image to pixels in a way every browser (incl. older iPhone Safari) handles.
export async function loadPixels(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  const blob = await res.blob();
  let img = null;
  if (self.createImageBitmap) {
    try { img = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
    catch (e) { try { img = await createImageBitmap(blob); } catch (e2) { img = null; } }
  }
  if (!img) {
    img = new Image(); const u = URL.createObjectURL(blob);
    await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error('decode ' + url)); img.src = u; });
  }
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height);
  c.width = c.height = 1; if (img.close) img.close();
  return d;
}
