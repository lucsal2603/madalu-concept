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

/* superficie dello yogurt al mirtillo: crema lilla marmorizzata con la purea e i pezzi di frutta */
function yogurtTop() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  const base = g.createRadialGradient(512, 512, 40, 512, 512, 520);
  base.addColorStop(0, '#d3b4cf'); base.addColorStop(1, '#c29bbd');
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  /* venature di purea, tracciate come curve morbide e sfumate */
  g.filter = 'blur(6px)';
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = Math.random() < 0.7 ? `rgba(${rnd(95, 130)},${rnd(30, 55)},${rnd(90, 120)},${rnd(0.12, 0.32)})` : `rgba(245,236,244,${rnd(0.2, 0.45)})`;
    g.lineWidth = rnd(6, 30); g.lineCap = 'round';
    let x = rnd(150, 874), y = rnd(150, 874);
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 3; k++) { const nx = x + rnd(-260, 260), ny = y + rnd(-260, 260); g.bezierCurveTo(x + rnd(-200, 200), y + rnd(-200, 200), nx + rnd(-200, 200), ny + rnd(-200, 200), nx, ny); x = nx; y = ny; }
    g.stroke();
  }
  g.filter = 'none';
  /* pezzi di mirtillo, irregolari, con l'alone di succo */
  for (let i = 0; i < 26; i++) {
    const x = rnd(160, 864), y = rnd(160, 864);
    if (Math.hypot(x - 512, y - 512) > 400) continue;
    const r = rnd(10, 22);
    g.filter = 'blur(5px)';
    g.fillStyle = 'rgba(140,60,130,0.35)'; g.beginPath(); g.arc(x, y, r * 2.2, 0, 7); g.fill();
    g.filter = 'blur(0.6px)';
    g.fillStyle = `rgb(${rnd(40, 62)},${rnd(14, 24)},${rnd(48, 66)})`;
    g.beginPath();
    for (let a = 0; a < 6.3; a += 0.5) { const rr = r * rnd(0.65, 1.1); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,230,255,0.35)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.25, 0, 7); g.fill();
  }
  g.filter = 'none';
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0.02, 0.07)})`; g.fillRect(rnd(0, 1024), rnd(0, 1024), 2, 2); }
  return c;
}
function bumpFrom(src) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.filter = 'grayscale(1) blur(3px)';
  g.drawImage(src, 0, 0, 512, 512);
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
const fillGeo = new THREE.LatheGeometry([V(0, 0.034), V(0.384, 0.034), V(rAt(fillTopY) - 0.018, fillTopY), V(rAt(fillTopY) - 0.03, fillTopY + 0.008)], S);
const topGeo = new THREE.CircleGeometry(rAt(fillTopY) - 0.025, S);
topGeo.rotateX(-Math.PI / 2);
{ /* superficie un po' mossa, come lo yogurt versato */
  const p = topGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    p.setY(i, 0.012 * Math.sin(x * 19 + z * 7) * Math.cos(z * 15) * (1 - d / 0.45) + 0.01 * (1 - d / 0.45));
  }
  topGeo.computeVertexNormals();
}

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
const yTopTex = yogurtTop();
const yogSide = new THREE.MeshPhysicalMaterial({ color: 0xc7a2c2, roughness: 0.62, sheen: 0.4, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.6 });
const yogTop = new THREE.MeshPhysicalMaterial({ map: tex(yTopTex), bumpMap: tex(bumpFrom(yTopTex), false), bumpScale: 1.4, roughness: 0.38, sheen: 0.5, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.7 });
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
  const top = new THREE.Mesh(topGeo, yogTop); top.position.y = fillTopY + 0.004;
  const tub = new THREE.Mesh(tubGeo, plastic); tub.renderOrder = 2;
  const label = new THREE.Mesh(labelGeo, labelMat); label.renderOrder = 1;
  body.add(fill, top, label, tub);
  /* il coperchio è incernierato sul bordo posteriore */
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.958, -0.5);
  const lid = new THREE.Mesh(lidGeo, lidMat); lid.position.set(0, -0.958, 0.5); lid.renderOrder = 3;
  hinge.add(lid);
  body.add(hinge);
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = 0.002; shadow.renderOrder = 0;
  body.add(shadow);
  scene.add(root);
  return { root, tilt, spin, hinge, slot: null, size: 1.5, k: 0, lid: 0, spinOff: 0, sway: 0 };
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
    j.root.position.set(r.left + r.width / 2 - W / 2, -(r.top + r.height / 2 - H / 2), 0);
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

window.YOG = yog;
dispatchEvent(new Event('yog-ready'));
