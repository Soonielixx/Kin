/**
 * Ilustración facial estética en SVG usada como modo simulación del escáner
 * y como miniatura de los escaneos de demostración. Se exporta como data URL
 * para poder guardarla en localStorage igual que una foto real.
 */
export function faceSvg(tone = 0): string {
  const skins = ['#E9C9A8', '#DDB58F', '#E4BFA0', '#D8AD86'];
  const bgs = ['#EFE4D2', '#E8DCC6', '#F1E7D6', '#E6D8C3'];
  const skin = skins[tone % skins.length];
  const bg = bgs[tone % bgs.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
<defs>
<radialGradient id="g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#FFF8EC"/><stop offset="1" stop-color="${bg}"/></radialGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skin}"/><stop offset="1" stop-color="#C99A72"/></linearGradient>
</defs>
<rect width="400" height="300" fill="url(#g)"/>
<path d="M120 300c6-46 40-70 80-70s74 24 80 70z" fill="#2E6F5E" opacity=".85"/>
<path d="M178 214h44v30c-8 8-36 8-44 0z" fill="url(#s)"/>
<path d="M136 120c-4-58 28-92 64-92s70 30 64 92c-6 0-10-20-14-36-20 10-64 12-96-2-6 14-10 38-18 38z" fill="#3A2A20"/>
<ellipse cx="200" cy="140" rx="58" ry="76" fill="url(#s)"/>
<path d="M142 118c10-38 30-58 58-58 30 0 50 22 58 58-16-22-36-30-58-30s-44 10-58 30z" fill="#3A2A20"/>
<path d="M170 132q10-6 20 0M210 132q10-6 20 0" stroke="#3A2A20" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M200 140v26q-6 4-10 2" stroke="#B88660" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M184 186q16 10 32 0" stroke="#A8644F" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<ellipse cx="166" cy="168" rx="12" ry="7" fill="#E39C86" opacity=".35"/>
<ellipse cx="234" cy="168" rx="12" ry="7" fill="#E39C86" opacity=".35"/>
<circle cx="142" cy="150" r="4" fill="#C59B27"/><circle cx="258" cy="150" r="4" fill="#C59B27"/>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
