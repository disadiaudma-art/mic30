// Known places: English and Malayalam spellings are counted as one place.
const PLACES = [
  ['Udma', 'ഉദുമ'], ['Chattanchal', 'ചട്ടഞ്ചാൽ'], ['Kasaragod', 'കാസർഗോഡ്', 'കാസറഗോഡ്', 'kasargod'],
  ['Kanhangad', 'കാഞ്ഞങ്ങാട്'], ['Melparamba', 'മേൽപ്പറമ്പ്'], ['Palakunnu', 'പാലക്കുന്ന്'],
  ['Bekal', 'ബേക്കൽ'], ['Poinachi', 'പൊയിനാച്ചി'], ['Cherkala', 'ചെർക്കള'], ['Nileshwaram', 'നീലേശ്വരം'],
];

export const clean = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();

export function normalisePlace(input) {
  const text = clean(input);
  const parts = text.toLowerCase().split('·').map((p) => p.trim());
  const hit = PLACES.find((names) => names.some((n) => parts.includes(n.normalize('NFC').toLowerCase())));
  const place = hit ? `${hit[0]} · ${hit[1]}` : text;
  return { place, placeKey: place.toLowerCase() };
}
