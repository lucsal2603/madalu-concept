/* Vasetto di yogurt Madalu in 3D, ricostruito dalle foto dei loro vasetti:
   plastica smerigliata traslucida, yogurt al mirtillo visibile attraverso,
   etichetta di carta con i testi stampati e il timbro della data.
   Ogni vasetto segue un elemento della pagina (lo "slot") e ne prende posizione e altezza. */
import * as THREE from 'three';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js';

const canvas = document.createElement('canvas');
canvas.className = 'yog-canvas';
canvas.setAttribute('aria-hidden', 'true');
document.body.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

const FOV = 16;
const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);
function resize() {
  const W = innerWidth, H = innerHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.position.set(0, 0, (H / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
  camera.updateProjectionMatrix();
}
resize();
addEventListener('resize', resize);

const key = new THREE.DirectionalLight(0xfff6ea, 2.3);
key.position.set(-1.2, 2.2, 2.4);
scene.add(key);
const rim = new THREE.DirectionalLight(0xdfe8ff, 0.9);
rim.position.set(2.2, 0.8, -1.6);
scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff, 0.25));

/* ---------- texture disegnate su canvas ---------- */
const maxAniso = renderer.capabilities.getMaxAnisotropy();
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}
function rnd(a, b) { return a + Math.random() * (b - a); }

/* etichetta: carta bianca, testi neri in Arial come sui vasetti veri, box "Seguici su facebook", timbro viola */
function labelCanvas() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1140;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, c.height);
  grd.addColorStop(0, '#fbfaf6'); grd.addColorStop(1, '#efece4');
  g.fillStyle = grd; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(120,110,90,${rnd(0.015, 0.05)})`; g.fillRect(rnd(0, 2048), rnd(0, 1140), 2, 2); }
  g.fillStyle = '#151515';
  g.textBaseline = 'alphabetic';
  g.font = '700 158px Arial, Helvetica, sans-serif';
  g.fillText('Yogurt al Mirtillo', 96, 215);
  g.font = '600 54px Arial, Helvetica, sans-serif';
  g.fillText('Latte di produzione aziendale', 640, 335);
  g.font = '400 54px Arial, Helvetica, sans-serif';
  g.fillText('Origine latte: ITALIA', 640, 400);
  g.fillText('Conservare in frigorifero a +4C°', 640, 465);
  g.font = '400 50px Arial, Helvetica, sans-serif';
  g.fillText('Da consumarsi', 96, 560);
  g.fillText('entro il:', 96, 618);
  g.fillText('Latte intero di montagna', 96, 760);
  /* box social */
  const bx = 1210, by = 545, bw = 560, bh = 150;
  g.lineWidth = 7; g.strokeStyle = '#2a2a2a';
  g.beginPath(); g.roundRect(bx, by, bw, bh, 22); g.stroke();
  g.fillStyle = '#2a2a2a'; g.beginPath(); g.roundRect(bx + 22, by + 26, 98, 98, 14); g.fill();
  g.fillStyle = '#fbfaf6'; g.font = '700 92px Arial, Helvetica, sans-serif'; g.fillText('f', bx + 52, by + 112);
  g.fillStyle = '#2a2a2a'; g.font = '400 36px Arial, Helvetica, sans-serif'; g.fillText('Seguici su', bx + 148, by + 58);
  g.font = '700 78px Arial, Helvetica, sans-serif'; g.fillText('facebook', bx + 146, by + 128);
  g.fillStyle = '#151515';
  g.font = '400 50px Arial, Helvetica, sans-serif';
  g.fillText('Prodotto e confezionato da:', 1150, 845);
  g.fillText('Az.Agr. MADALU presso:', 1150, 908);
  g.fillText('Via Molini 10, Calasca-C. 28873 (VB)', 1150, 971);
  /* timbro della data, inchiostro viola un po' consumato */
  g.save();
  g.translate(250, 690); g.rotate(-0.09);
  g.fillStyle = 'rgba(112,52,150,0.82)';
  g.font = '700 104px "Courier New", Courier, monospace';
  g.fillText('28 DIC 2026', 0, 0);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0.3, 0.9)})`; g.beginPath(); g.arc(rnd(-10, 720), rnd(-90, 20), rnd(1, 4.5), 0, 7); g.fill(); }
  g.restore();
  /* bordo appena più scuro, come la carta tagliata */
  g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 10; g.strokeRect(0, 0, c.width, c.height);
  return c;
}

/* ---------- rumore per lo yogurt: rilievi morbidi e marmorizzazione della purea ---------- */
function hash3(x, y, z) {
  let n = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(z, 0x1b873593);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t;
  return L(
    L(L(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), L(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
    L(L(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), L(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v), w);
}
function fbm(x, y, z, o = 4) { let a = 0, f = 1, m = 0.5; for (let i = 0; i < o; i++) { a += m * noise3(x * f, y * f, z * f); f *= 2.03; m *= 0.5; } return a / (1 - Math.pow(0.5, o)); }
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* colori dello yogurt al mirtillo (crema lilla, purea viola scura, venature di bianco) */
const C_BASE = [214, 186, 216], C_CREAM = [244, 236, 243], C_PUREE = [92, 38, 104], C_PUREE2 = [150, 82, 150];
function yogColor(base, cream, puree, deep) {
  const c = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    let v = mix(C_BASE[i] * base, C_CREAM[i], cream);
    v = mix(v, C_PUREE2[i], puree * (1 - deep));
    v = mix(v, C_PUREE[i], puree * deep);
    c[i] = v;
  }
  return c;
}
/* ---------- geometrie (unità: altezza del vasetto = 1) ---------- */
const S = 72;
const rAt = y => 0.400 + (0.462 - 0.400) * (y - 0.02) / 0.78;
const V = (x, y) => new THREE.Vector2(x, y);

const tubProfile = [
  V(0.0, 0.0), V(0.37, 0.0), V(0.392, 0.006), V(0.40, 0.02),
  V(rAt(0.4), 0.4), V(0.462, 0.80),
  V(0.476, 0.805), V(0.486, 0.818), V(0.486, 0.848), V(0.474, 0.858), V(0.466, 0.862),
  V(0.468, 0.905), V(0.488, 0.912), V(0.494, 0.928), V(0.490, 0.946), V(0.472, 0.95),
  V(0.458, 0.946), V(0.452, 0.90), V(0.388, 0.032), V(0.0, 0.03)
];
const tubGeo = new THREE.LatheGeometry(tubProfile, S);

const fillTopY = 0.79;
const rIn = y => 0.388 + (0.452 - 0.388) * (y - 0.032) / 0.868;      /* parete interna del vasetto */
const TOP_R = rIn(fillTopY) - 0.003;
const MEN = 0.024;                                                     /* lo yogurt risale sulla parete */

/* mirtilli interi affioranti: posizioni fisse così rilievo, colore e frutti combaciano */
const BERRIES = [];
let seed = 7;
const srnd = (a, b) => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a); };
for (let i = 0, tries = 0; i < 9 && tries < 400; tries++) {
  const r = Math.sqrt(srnd(0, 1)) * TOP_R * 0.8, a = srnd(0, Math.PI * 2);
  const x = Math.cos(a) * r, z = Math.sin(a) * r, s = srnd(0.028, 0.04);
  if (BERRIES.some(b => Math.hypot(b.x - x, b.z - z) < (b.s + s) * 1.6)) continue;
  BERRIES.push({ x, z, s }); i++;
}
function topH(x, z) {
  const r = Math.hypot(x, z), th = Math.atan2(z, x), rn = r / TOP_R;
  const warp = fbm(x * 5 + 7, z * 5, 1.3, 3);
  const env = sstep(0.05, 0.2, rn) * (1 - sstep(0.72, 0.96, rn));
  let h = 0.0085 * Math.sin(rn * 21 + th + warp * 4.2) * env;           /* pieghe a spirale della colata */
  h += 0.007 * (fbm(x * 9 + 3, z * 9, 4.1, 4) - 0.5) * 2 * (1 - rn ** 4);  /* morbidezza irregolare */
  h += 0.006 * (1 - rn * rn);                                            /* leggera cupola */
  h += MEN * Math.exp(-(TOP_R - r) / 0.02);                              /* menisco sulla parete */
  for (const b of BERRIES) { const d = Math.hypot(x - b.x, z - b.z) / (b.s * 1.9); h += 0.006 * Math.exp(-d * d); }
  return h;
}
function yogTopTextures() {
  const N = 640, c = document.createElement('canvas'), cr = document.createElement('canvas');
  c.width = c.height = cr.width = cr.height = N;
  const g = c.getContext('2d'), gr = cr.getContext('2d');
  const img = g.createImageData(N, N), rim = gr.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i / N - 0.5) * 2 * TOP_R * 1.04, z = (j / N - 0.5) * 2 * TOP_R * 1.04;
    const r = Math.hypot(x, z), th = Math.atan2(z, x), rn = Math.min(1, r / TOP_R);
    const warp = fbm(x * 5 + 7, z * 5, 1.3, 3);
    const sp = Math.sin(rn * 17 + th + warp * 7.5 + 1.9);
    const n1 = fbm(x * 7 + warp * 2, z * 7, 8.2, 4), n2 = fbm(x * 16, z * 16 + warp, 2.7, 3);
    let puree = sstep(0.4, 0.9, sp * 0.38 + n1 * 1.1 - 0.12) * sstep(0.2, 0.62, n2) * (0.75 + 0.25 * n1);
    let cream = sstep(0.6, 0.95, -sp * 0.5 + fbm(x * 6, z * 6 + 4, 5.5, 3)) * 0.55;
    for (const b of BERRIES) { const d = Math.hypot(x - b.x, z - b.z) / (b.s * 2.3); puree = Math.max(puree, 0.85 * Math.exp(-d * d * 1.4)); }
    puree *= 1 - sstep(0.9, 1, rn) * 0.6;
    const deep = sstep(0.4, 0.9, puree + n2 * 0.3 - 0.2);
    const base = 0.97 + (fbm(x * 3, z * 3, 9.9, 2) - 0.5) * 0.08;
    const col = yogColor(base, cream, puree, deep), o = (j * N + i) * 4;
    img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
    const rough = 255 * mix(0.34, 0.16, puree);
    rim.data[o] = rim.data[o + 1] = rim.data[o + 2] = rough; rim.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); gr.putImageData(rim, 0, 0);
  return { map: c, rough: cr };
}
/* superficie dello yogurt: disco a griglia polare con i rilievi veri, non una texture piatta */
const topGeo = (() => {
  const NR = 84, NA = 168, pos = [], uv = [], idx = [], k = TOP_R * 1.04 * 2;
  pos.push(0, topH(0, 0), 0); uv.push(0.5, 0.5);
  for (let ri = 1; ri <= NR; ri++) {
    const r = TOP_R * Math.pow(ri / NR, 0.85);
    for (let ai = 0; ai < NA; ai++) {
      const a = ai / NA * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
      pos.push(x, topH(x, z), z); uv.push(x / k + 0.5, 1 - (z / k + 0.5));
    }
  }
  for (let ai = 0; ai < NA; ai++) idx.push(0, 1 + (ai + 1) % NA, 1 + ai);
  for (let ri = 1; ri < NR; ri++) for (let ai = 0; ai < NA; ai++) {
    const a = 1 + (ri - 1) * NA + ai, b = 1 + (ri - 1) * NA + (ai + 1) % NA, c = a + NA, d = b + NA;
    idx.push(a, b, d, a, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
})();
/* corpo dello yogurt lungo la parete, fino al menisco */
const fillPts = [V(0, 0.034), V(0.384, 0.034)];
for (let i = 0; i <= 14; i++) { const y = 0.045 + (fillTopY - 0.045) * i / 14; fillPts.push(V(rIn(y) - 0.003, y)); }
fillPts.push(V(TOP_R, fillTopY + topH(TOP_R * 0.9999, 0) - 0.001));
const fillGeo = new THREE.LatheGeometry(fillPts, 96);
function yogSideTexture() {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const th = i / W * Math.PI * 2, y = 1 - j / H, cx = Math.cos(th) * 1.6, cz = Math.sin(th) * 1.6;
    const warp = fbm(cx, cz, y * 3, 3);
    const band = Math.sin(th * 2 + y * 26 + warp * 5);
    const puree = sstep(0.45, 0.9, band * 0.5 + fbm(cx * 2.4, cz * 2.4, y * 6 + 3, 4) - 0.1) * sstep(0.08, 0.2, y);
    const cream = sstep(0.62, 0.9, fbm(cx * 3, cz * 3 + 5, y * 8, 3)) * 0.5;
    const col = yogColor(0.97, cream, puree, sstep(0.5, 0.9, puree)), o = (j * W + i) * 4;
    img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
/* yogurt rimasto attaccato: sulla parete sopra il livello e sotto il coperchio */
function smearAlpha(w, h, kind) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let a;
    if (kind === 'wall') {
      const th = i / w * Math.PI * 2, y = 1 - j / h;
      const edge = 0.18 + 0.55 * fbm(Math.cos(th) * 3, Math.sin(th) * 3, 2.2, 4) ** 1.6;
      a = 1 - sstep(edge - 0.06, edge + 0.02, y);
    } else {
      const x = i / w * 2 - 1, z = j / h * 2 - 1, r = Math.hypot(x, z);
      const n = fbm(x * 3 + 4, z * 3, 6.6, 4);
      a = sstep(0.62, 0.72, r + n * 0.35 - 0.12) * (1 - sstep(0.97, 1, r)) * sstep(0.35, 0.5, n + 0.05);
    }
    const o = (j * w + i) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = 255 * a; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
const smearGeo = (() => {
  const pts = []; for (let i = 0; i <= 6; i++) { const y = fillTopY + 0.012 + 0.07 * i / 6; pts.push(V(rIn(y) - 0.0018, y)); }
  return new THREE.LatheGeometry(pts, 96);
})();
const lidSmearGeo = new THREE.CircleGeometry(0.445, 64); lidSmearGeo.rotateX(Math.PI / 2);
const berryGeo = (() => {
  const geo = new THREE.SphereGeometry(1, 28, 20), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let k = 1 + 0.06 * (fbm(x * 2.5 + 1, y * 2.5, z * 2.5, 3) - 0.5);
    const top = Math.max(0, y); k -= 0.22 * Math.exp(-(((1 - top) / 0.12) ** 2)) * (0.6 + 0.4 * Math.cos(Math.atan2(z, x) * 5)); /* la coroncina */
    p.setXYZ(i, x * k, y * k * 0.82, z * k);
  }
  geo.computeVertexNormals(); return geo;
})();

const lidProfile = [
  V(0.0, 0.99), V(0.30, 0.988), V(0.452, 0.982), V(0.47, 0.976), V(0.478, 0.968),
  V(0.482, 0.96), V(0.50, 0.958), V(0.508, 0.95), V(0.508, 0.915), V(0.50, 0.905), V(0.494, 0.905),
  V(0.496, 0.95), V(0.47, 0.955), V(0.468, 0.968), V(0.45, 0.974), V(0.0, 0.979)
];
const lidGeo = new THREE.LatheGeometry(lidProfile, S);

const labY0 = 0.17, labY1 = 0.735, labArc = 2.35;
const labelGeo = new THREE.CylinderGeometry(rAt(labY1) + 0.0035, rAt(labY0) + 0.0035, labY1 - labY0, 96, 1, true, -labArc / 2, labArc);
labelGeo.translate(0, (labY0 + labY1) / 2, 0);

/* ---------- materiali ---------- */
const plastic = new THREE.MeshPhysicalMaterial({
  color: 0xeef0f1, roughness: 0.3, metalness: 0, transparent: true, opacity: 0.34,
  clearcoat: 0.7, clearcoatRoughness: 0.22, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5
});
const lidMat = plastic.clone();
lidMat.opacity = 0.5;
/* le texture dello yogurt sono pre-calcolate in media/yog/ (con ?bake si rigenerano dal codice qui sopra) */
const BAKE = /[?&]bake\b/.test(location.search);
const loader = new THREE.TextureLoader();
const pending = [];
function baked(name, make, srgb = true) {
  if (BAKE) { const c = make(); (window.__bake ||= {})[name] = c; return tex(c, srgb); }
  let done; pending.push(new Promise(r => (done = r)));
  const t = loader.load(`media/yog/${name}.png`, () => done(), undefined, () => done());
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
  return t;
}
let yTopPair = null; const yPair = () => (yTopPair ||= yogTopTextures());
const yTop = { map: baked('top', () => yPair().map), rough: baked('top-rough', () => yPair().rough, false) };
/* yogurt: superficie lucida e umida (clearcoat), luce che "entra" nella crema (emissivo tenue al posto dello scattering) */
const yogTop = new THREE.MeshPhysicalMaterial({
  map: yTop.map, roughnessMap: yTop.rough, roughness: 1, metalness: 0,
  clearcoat: 0.55, clearcoatRoughness: 0.18, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xfff4ff),
  emissive: 0xffffff, emissiveMap: yTop.map, emissiveIntensity: 0.16, envMapIntensity: 0.9
});
const ySideMap = baked('side', yogSideTexture);
const yogSide = new THREE.MeshPhysicalMaterial({
  map: ySideMap, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.25, sheen: 0.3, sheenColor: new THREE.Color(0xffffff),
  emissive: 0xffffff, emissiveMap: ySideMap, emissiveIntensity: 0.14, envMapIntensity: 0.8
});
const smearMat = new THREE.MeshPhysicalMaterial({
  color: 0xdcc6dd, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2, emissive: 0xdcc6dd, emissiveIntensity: 0.14,
  alphaMap: baked('smear-wall', () => smearAlpha(512, 96, 'wall'), false), transparent: true, side: THREE.DoubleSide, depthWrite: false
});
const lidSmearMat = smearMat.clone();
lidSmearMat.alphaMap = baked('smear-lid', () => smearAlpha(512, 512, 'lid'), false); lidSmearMat.opacity = 0.9;
const berryMat = new THREE.MeshPhysicalMaterial({
  color: 0x1a0c26, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.28, sheen: 0.35, sheenRoughness: 0.6,
  sheenColor: new THREE.Color(0x4b3c6a), envMapIntensity: 0.55
});
const labelMat = new THREE.MeshStandardMaterial({ map: tex(labelCanvas()), roughness: 0.88, metalness: 0, envMapIntensity: 0.55, polygonOffset: true, polygonOffsetFactor: -2 });

/* ombra di contatto morbida */
const shadowGeo = new THREE.PlaneGeometry(1.25, 1.25); shadowGeo.rotateX(-Math.PI / 2);
const shadowMat = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const r = g.createRadialGradient(128, 128, 30, 128, 128, 128);
  r.addColorStop(0, 'rgba(20,25,15,0.42)'); r.addColorStop(0.55, 'rgba(20,25,15,0.14)'); r.addColorStop(1, 'rgba(20,25,15,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false });
})();

function makeJar() {
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  root.add(tilt); tilt.add(spin);
  const body = new THREE.Group();
  body.position.y = -0.5;
  spin.add(body);
  const fill = new THREE.Mesh(fillGeo, yogSide);
  const top = new THREE.Mesh(topGeo, yogTop); top.position.y = fillTopY;
  const berries = new THREE.InstancedMesh(berryGeo, berryMat, BERRIES.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  BERRIES.forEach((b, i) => {
    e.set(rnd(-0.5, 0.5), rnd(0, 6.3), rnd(-0.5, 0.5)); q.setFromEuler(e);
    m4.compose(new THREE.Vector3(b.x, fillTopY + topH(b.x, b.z) - b.s * 0.35, b.z), q, new THREE.Vector3(b.s, b.s, b.s));
    berries.setMatrixAt(i, m4);
  });
  const smear = new THREE.Mesh(smearGeo, smearMat); smear.renderOrder = 1;
  const tub = new THREE.Mesh(tubGeo, plastic); tub.renderOrder = 2;
  const label = new THREE.Mesh(labelGeo, labelMat); label.renderOrder = 1;
  body.add(fill, top, berries, smear, label, tub);
  /* il coperchio è incernierato sul bordo posteriore */
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.958, -0.5);
  const lid = new THREE.Mesh(lidGeo, lidMat); lid.position.set(0, -0.958, 0.5); lid.renderOrder = 3;
  const lidSmear = new THREE.Mesh(lidSmearGeo, lidSmearMat); lidSmear.position.set(0, 0.976 - 0.958, 0.5); lidSmear.renderOrder = 2;
  hinge.add(lid, lidSmear);
  body.add(hinge);
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = 0.002; shadow.renderOrder = 0;
  body.add(shadow);
  scene.add(root);
  return { root, tilt, spin, hinge, slot: null, size: 1.5, k: 0, lid: 0, spinOff: 0, sway: 0, back: 0 };
}

const jars = [];
const yog = {
  ready: true,
  jars,
  add(slot, size = 1.5) { const j = makeJar(); j.slot = slot; j.size = size; jars.push(j); return j; },
  canvas
};

/* ---------- loop ---------- */
let vel = 0, lastY = scrollY, t0 = performance.now(), scrollRot = scrollY * 0.0055;
function frame(now) {
  const t = (now - t0) / 1000;
  const dy = scrollY - lastY; lastY = scrollY;
  vel += (THREE.MathUtils.clamp(dy, -80, 80) - vel) * 0.08;
  /* il vasetto gira su se stesso seguendo lo scroll: un giro ogni ~1100 px, con un po' d'inerzia */
  scrollRot += (scrollY * 0.0055 - scrollRot) * 0.12;
  const W = innerWidth, H = innerHeight;
  for (const j of jars) {
    if (!j.slot) continue;
    const r = j.slot.getBoundingClientRect();
    const on = r.bottom > -200 && r.top < H + 200 && j.k > 0.001;
    j.root.visible = on;
    if (!on) continue;
    const h = r.height * j.size * j.k;
    j.root.scale.setScalar(Math.max(h, 0.0001));
    /* back: il vasetto arretra in profondità (0 = al suo posto, 1 = lontano dietro la pagina) */
    j.root.position.set(r.left + r.width / 2 - W / 2, -(r.top + r.height / 2 - H / 2) + j.back * H * 0.08, -j.back * camera.position.z * 4);
    j.tilt.rotation.x = 0.32 + j.lid * 0.12;
    j.tilt.rotation.z = vel * 0.004;
    j.spin.rotation.y = j.spinOff + scrollRot * j.sway + Math.sin(t * 0.55) * 0.12 * j.sway;
    j.hinge.rotation.x = -2.05 * j.lid;
    j.hinge.position.y = 0.958 + 0.06 * Math.sin(Math.PI * Math.min(j.lid, 1));
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

await Promise.race([Promise.all(pending), new Promise(r => setTimeout(r, 4000))]);
/* prepara gli shader prima che parta l'animazione d'ingresso, così il primo fotogramma non scatta */
{
  const w = makeJar(); w.root.scale.setScalar(100); w.hinge.rotation.x = -1;
  renderer.compile(scene, camera); renderer.render(scene, camera);
  scene.remove(w.root);
}
window.YOG = yog;
dispatchEvent(new Event('yog-ready'));
