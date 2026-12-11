// Estabilidade do Joelho (híbrido) — módulo 3D do Beat 2: vista explodida do joelho. Exposto em window.Joelho3D.
// Motor determinístico: tudo é função pura de t em window.seek(t). A captura abre uma página nova a cada
// quadro, então a cena inteira é montada do zero para o t pedido (nada depende de quadros anteriores).
// Sem requestAnimationFrame, sem Math.random, sem Date.now, sem CDN: three.js vem empacotado em cena3d.js.
// Fonte → pacote: ver build.sh (esbuild, IIFE).
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const W = 1080, H = 1920;
const COR = { bg: 0x0b0d0a, tj: 0x202d11, ol: 0x76823f, txt: 0xe8e9df, al: 0xc83e3b };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pr = (lt, a, d) => cl((lt - a) / d);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const oc = (x) => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;
const r1 = (x) => Math.round(x * 10) / 10;

// ── materiais ───────────────────────────────────────────────────────────────────────────────
const M = {
  osso: () => new THREE.MeshPhysicalMaterial({ color: COR.txt, roughness: 0.46, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
  corpo: () => new THREE.MeshPhysicalMaterial({ color: COR.txt, roughness: 0.5, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  oliva: (em = 0.22) => new THREE.MeshPhysicalMaterial({ color: COR.ol, emissive: COR.ol, emissiveIntensity: em, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
  cartilagem: () => new THREE.MeshPhysicalMaterial({ color: COR.ol, emissive: COR.ol, emissiveIntensity: 0.12, roughness: 0.25, transparent: true, opacity: 0.55, clearcoat: 0.8, depthWrite: false }),
  tendao: () => new THREE.MeshPhysicalMaterial({ color: 0xd9dbcc, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
  alerta: () => new THREE.MeshStandardMaterial({ color: COR.al, emissive: COR.al, emissiveIntensity: 0.35, roughness: 0.5 }),
  tarja: () => new THREE.MeshStandardMaterial({ color: COR.tj, roughness: 0.8 }),
  chapa: () => new THREE.MeshStandardMaterial({ color: 0x11140f, roughness: 0.92 }),
  linha: (cor, op = 1) => new THREE.LineBasicMaterial({ color: cor, transparent: op < 1, opacity: op }),
};
const sombra = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

// Segmento cônico entre a e b (raio ra em a, rb em b) com tampas esféricas.
function membro(a, b, ra, rb, mat, tampas = true) {
  const g = new THREE.Group();
  const d = b.clone().sub(a), L = d.length();
  const cil = new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, L, 32, 1, true), mat);
  cil.position.copy(a).addScaledVector(d, 0.5);
  cil.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  g.add(cil);
  if (tampas) {
    const sa = new THREE.Mesh(new THREE.SphereGeometry(ra, 32, 16), mat); sa.position.copy(a); g.add(sa);
    const sb = new THREE.Mesh(new THREE.SphereGeometry(rb, 32, 16), mat); sb.position.copy(b); g.add(sb);
  }
  return sombra(g);
}
// Elipsoide orientado por uma base (x, y, z).
function elipsoide(c, rx, ry, rz, mat, base) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat);
  m.scale.set(rx, ry, rz); m.position.copy(c);
  if (base) m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(base.x, base.y, base.z));
  m.castShadow = m.receiveShadow = true;
  return m;
}
// Seta 3D (haste + ponta) de a para b.
function seta(a, b, r, mat) {
  const g = new THREE.Group();
  const d = b.clone().sub(a), L = d.length(), u = d.clone().normalize();
  const hp = Math.min(L * 0.38, r * 7);
  const hst = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L - hp, 20), mat);
  hst.position.copy(a).addScaledVector(u, (L - hp) / 2);
  hst.quaternion.setFromUnitVectors(V(0, 1, 0), u);
  const pt = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, hp, 28), mat);
  pt.position.copy(a).addScaledVector(u, L - hp / 2);
  pt.quaternion.setFromUnitVectors(V(0, 1, 0), u);
  g.add(hst, pt);
  return sombra(g);
}
// Linha tracejada 3D.
function tracejada(a, b, cor, op = 1, dash = 0.04, gap = 0.03) {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
  const ln = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: cor, dashSize: dash, gapSize: gap, transparent: true, opacity: op }));
  ln.computeLineDistances();
  return ln;
}

// ── manequim de captura de movimento ────────────────────────────────────────────────────────
// P: cab, pes (pescoço), oE/oD ombros, cE/cD cotovelos, mE/mD mãos, pel, qE/qD quadris, jE/jD joelhos,
// tE/tD tornozelos, dE/dD dedos. Lado E = esquerdo do atleta. opt.oliva: segmentos em destaque.
function manequim(P, opt = {}) {
  const g = new THREE.Group();
  const ol = new Set(opt.oliva || []);
  const mc = M.corpo(), mo = M.oliva(0.28);
  const mat = (k) => (ol.has(k) ? mo : mc);
  const p = {}; for (const k in P) p[k] = V(...P[k]);
  // base do tronco
  const yb = p.pes.clone().sub(p.pel).normalize();
  const xb = p.qE.clone().sub(p.qD); xb.addScaledVector(yb, -xb.dot(yb)).normalize();
  const zb = new THREE.Vector3().crossVectors(xb, yb).normalize();
  const base = { x: xb, y: yb, z: zb };
  const peito = p.pel.clone().lerp(p.pes, 0.68);
  g.add(elipsoide(p.pel.clone().addScaledVector(yb, 0.02), 0.145, 0.095, 0.1, mat("pelve"), base));
  g.add(elipsoide(peito, 0.15, 0.19, 0.095, mat("tronco"), base));
  g.add(membro(p.pel.clone().lerp(p.pes, 0.22), p.pel.clone().lerp(p.pes, 0.5), 0.085, 0.105, mat("tronco")));
  g.add(membro(p.pes, p.cab.clone().lerp(p.pes, 0.55), 0.045, 0.045, mc));
  const cab = elipsoide(p.cab, 0.085, 0.1, 0.09, mc, base); g.add(cab);
  for (const s of ["E", "D"]) {
    g.add(membro(p["o" + s], p["c" + s], 0.036, 0.03, mat("braco")));
    g.add(membro(p["c" + s], p["m" + s], 0.028, 0.022, mat("braco")));
    g.add(membro(p["q" + s], p["j" + s], 0.062, 0.045, ol.has("coxa") || ol.has("coxa" + s) ? mo : mc));
    g.add(membro(p["j" + s], p["t" + s], 0.043, 0.03, mat("perna")));
    g.add(membro(p["t" + s], p["d" + s], 0.03, 0.02, mc));
  }
  // marcadores de captura (anéis oliva nas articulações de membro inferior)
  for (const k of ["qE", "qD", "jE", "jD", "tE", "tD"]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(k[0] === "j" ? 0.03 : 0.024, 24, 16), M.oliva(0.6));
    s.position.copy(p[k]).add(opt.olhar ? opt.olhar.clone().multiplyScalar(k[0] === "q" ? 0.08 : k[0] === "j" ? 0.06 : 0.045) : V(0, 0, 0));
    g.add(s);
  }
  return sombra(g);
}
const pose = (chaves, lt) => {
  if (lt <= chaves[0][0]) return chaves[0][1];
  for (let i = 0; i < chaves.length - 1; i++) {
    const [ta, A] = chaves[i], [tb, B] = chaves[i + 1];
    if (lt <= tb) {
      const k = io((lt - ta) / (tb - ta)), o = {};
      for (const j in A) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k), lerp(A[j][2], B[j][2], k)];
      return o;
    }
  }
  return chaves[chaves.length - 1][1];
};

// Chapa de laboratório: disco escuro com retícula e anel graduado (limitado, não ocupa a tela toda).
function chapa(R, passo, op = 0.28) {
  const g = new THREE.Group();
  const d = new THREE.Mesh(new THREE.CircleGeometry(R, 96), M.chapa());
  d.rotation.x = -Math.PI / 2; d.receiveShadow = true; g.add(d);
  const pts = [];
  for (let v = -R; v <= R + 1e-6; v += passo) {
    const h = Math.sqrt(Math.max(0, R * R - v * v));
    pts.push(V(v, 0.001, -h), V(v, 0.001, h), V(-h, 0.001, v), V(h, 0.001, v));
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), M.linha(COR.ol, op)));
  const anel = new THREE.Mesh(new THREE.RingGeometry(R * 0.995, R * 1.01, 128), new THREE.MeshBasicMaterial({ color: COR.ol, transparent: true, opacity: 0.7 }));
  anel.rotation.x = -Math.PI / 2; anel.position.y = 0.002; g.add(anel);
  const tq = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, l = i % 6 === 0 ? 0.06 : 0.03;
    tq.push(V(Math.cos(a) * R, 0.002, Math.sin(a) * R), V(Math.cos(a) * (R + l * R), 0.002, Math.sin(a) * (R + l * R)));
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tq), M.linha(COR.ol, 0.6)));
  return g;
}
function caixa(w, h, d, pos) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.012), new THREE.MeshStandardMaterial({ color: 0x161b12, roughness: 0.85 }));
  m.position.copy(pos); m.castShadow = m.receiveShadow = true; g.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), M.linha(COR.ol, 0.9));
  e.position.copy(pos); g.add(e);
  return g;
}

// ── joelho anatômico (direito; unidades em cm; vista anterior em azimute 0°) ──────────────────
// +x = lateral (fíbula), −x = medial, +z = anterior, +y = proximal.
function joelho(ex, opt = {}) {
  const g = new THREE.Group();
  const osso = M.osso(), lig = M.oliva(0.32), cart = M.cartilagem(), tend = M.tendao();
  // Fêmur distal: diáfise + metáfise (torno) + côndilos + tróclea; corte de secção no topo.
  const perfF = [[0, 11], [1.55, 11], [1.6, 8], [1.9, 5.5], [2.8, 3.6], [3.5, 2.6], [3.55, 2.2], [0, 2.2]].map(([r, y]) => new THREE.Vector2(r, y));
  const fem = new THREE.Mesh(new THREE.LatheGeometry(perfF, 64), osso); fem.scale.set(1, 1, 0.78); g.add(fem);
  const corteF = new THREE.Mesh(new THREE.CircleGeometry(1.55, 48), new THREE.MeshStandardMaterial({ color: 0x9ea393, roughness: 0.9 }));
  corteF.rotation.x = -Math.PI / 2; corteF.position.y = 11.01; corteF.scale.set(1, 0.78, 1); g.add(corteF);
  for (const sx of [-1, 1]) {
    g.add(elipsoide(V(1.85 * sx, 1.35, -0.25), 1.75, 1.75, 2.55, osso));
    // cartilagem articular dos côndilos (casca translúcida oliva)
    g.add(elipsoide(V(1.85 * sx, 1.25 - ex * 0.15, -0.2), 1.83, 1.8, 2.62, cart));
  }
  g.add(elipsoide(V(0, 2.2, 1.1), 2.4, 1.3, 1.2, osso)); // tróclea
  // Tíbia proximal: platô + metáfise + tuberosidade; corte de secção na base.
  const perfT = [[0, -11], [1.45, -11], [1.5, -7.5], [2.2, -4.2], [3.4, -1.6], [3.75, -0.85], [0, -0.85]].map(([r, y]) => new THREE.Vector2(r, y));
  const tib = new THREE.Mesh(new THREE.LatheGeometry(perfT, 64), osso); tib.scale.set(1, 1, 0.74); tib.position.y = -ex * 0.6; g.add(tib);
  const corteT = new THREE.Mesh(new THREE.CircleGeometry(1.45, 48), new THREE.MeshStandardMaterial({ color: 0x9ea393, roughness: 0.9 }));
  corteT.rotation.x = Math.PI / 2; corteT.position.y = -11.01 - ex * 0.6; corteT.scale.set(1, 0.74, 1); g.add(corteT);
  g.add(elipsoide(V(0.2, -3.6 - ex * 0.6, 1.75), 0.9, 1.3, 0.6, osso)); // tuberosidade
  // Fíbula (lateral e posterior)
  g.add(membro(V(3.0, -2.6 - ex * 0.6, -0.9), V(2.6, -11, -0.9), 0.95, 0.6, osso));
  // Cartilagem do platô + meniscos (em "C" medial, "O" lateral), descolados para cima com a explosão.
  const yP = -0.7 - ex * 0.3;
  for (const sx of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.16, 48), cart);
    c.position.set(1.8 * sx, yP - 0.08, -0.1); c.scale.set(1, 1, 1.35); g.add(c);
    const arco = sx < 0 ? Math.PI * 1.55 : Math.PI * 1.8;
    const men = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.34, 20, 64, arco), lig);
    men.rotation.x = Math.PI / 2; men.rotation.z = sx < 0 ? Math.PI * 0.72 : Math.PI * 0.6;
    men.scale.set(1, 1.32, 0.7); men.position.set(1.8 * sx, yP + 0.25 + ex * 0.35, -0.1);
    men.castShadow = men.receiveShadow = true; g.add(men);
  }
  // Ligamentos (oliva): LCA, LCP (traço claro), LCM (faixa larga medial), LCL (cordão até a cabeça da fíbula).
  const lca = membro(V(-0.5, yP + 0.2, 1.0), V(0.9, 1.6, -1.2), 0.42, 0.36, lig); g.add(lca);
  g.add(membro(V(0.3, yP + 0.1, -1.9), V(-0.8, 1.7, 0.6), 0.36, 0.32, M.oliva(0.12)));
  const lcm = membro(V(-3.55, 2.4, 0.1), V(-3.45, -5.2 - ex * 0.6, 0.45), 0.5, 0.42, lig); lcm.scale.set(1, 1, 1); g.add(lcm);
  const lcmF = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.4, 1.6), lig); lcmF.position.set(-3.6, -1.4 - ex * 0.3, 0.25); lcmF.castShadow = true; g.add(lcmF);
  const lcl = membro(V(3.65, 2.1, -0.5), V(3.15, -2.35 - ex * 0.6, -0.8), 0.34, 0.3, lig); g.add(lcl);
  // Aparelho extensor em camadas, descolando para a frente (+z): lig. patelar, patela, tendão quadricipital.
  const fr = opt.frente ?? 1, zL = 3.2 * ex * fr, zP = 5.6 * ex * fr, zQ = 8.0 * ex * fr;
  const patela = elipsoide(V(0, 2.0 + ex * 0.4, 2.9 + zP), 1.6, 1.95, 0.75, osso); g.add(patela);
  g.add(elipsoide(V(0, 2.0 + ex * 0.4, 2.35 + zP), 1.45, 1.75, 0.35, cart)); // face articular
  const ligP = membro(V(0, 0.3 + ex * 0.2, 2.6 + zL), V(0.2, -3.4 - ex * 0.6, 2.2 + zL), 0.72, 0.6, tend); ligP.scale.set(1, 1, 1); g.add(ligP);
  const quad = membro(V(0, 3.6 + ex * 0.4, 2.85 + zQ), V(0, 9.6, 2.0 + zQ), 0.95, 1.35, tend); g.add(quad);
  // fios-guia da explosão (de onde cada camada saiu)
  if (ex > 0.02) {
    for (const [a, b] of [[V(0, 2.0, 2.9), V(0, 2.0 + ex * 0.4, 2.9 + zP)], [V(0, 6.5, 2.2), V(0, 6.5, 2.2 + zQ)], [V(0.1, -1.6, 2.4), V(0.1, -1.6, 2.4 + zL)]])
      g.add(tracejada(a, b, COR.txt, 0.45, 0.35, 0.3));
  }
  const ancoras = {
    PATELA: V(1.6, 2.4 + ex * 0.4, 2.9 + zP), "TENDÃO QUADRICIPITAL": V(1.2, 8.0, 2.3 + zQ), "LIG. PATELAR": V(0.75, -2.0, 2.4 + zL),
    LCA: V(0.2, 0.6, 0), LCM: V(-3.85, -1.6, 0.4), LCL: V(3.5, 0, -0.6), MENISCOS: V(-3.1, yP + 0.25 + ex * 0.35, 0.6), CARTILAGEM: V(3.4, 1.0, 0.6),
  };
  return { g: sombra(g), ancoras };
}

// ── palco / câmera / luz ────────────────────────────────────────────────────────────────────
function palco() {
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, alpha: false });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.setClearColor(COR.bg, 1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(COR.bg);
  cena.fog = new THREE.Fog(COR.bg, 10, 30);
  const cam = new THREE.PerspectiveCamera(22, W / H, 0.05, 2000);
  return { renderer, cena, cam };
}
function luzes(cena, escala, alvo) {
  cena.add(new THREE.HemisphereLight(0xe8e9df, 0x0b0d0a, 0.55));
  const key = new THREE.DirectionalLight(0xf3f3ea, 2.6);
  key.position.copy(alvo).add(V(-2.2, 3.6, 2.8).multiplyScalar(escala)); key.target.position.copy(alvo);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02 * escala; key.shadow.radius = 4;
  const sc = key.shadow.camera; sc.left = sc.bottom = -1.6 * escala; sc.right = sc.top = 1.6 * escala; sc.near = 0.1 * escala; sc.far = 12 * escala;
  cena.add(key, key.target);
  const rim = new THREE.DirectionalLight(COR.ol, 3.2); rim.position.copy(alvo).add(V(2.6, 2.2, -3.0).multiplyScalar(escala)); rim.target.position.copy(alvo); cena.add(rim, rim.target);
  const fill = new THREE.DirectionalLight(0xe8e9df, 0.5); fill.position.copy(alvo).add(V(3, 0.6, 2.4).multiplyScalar(escala)); fill.target.position.copy(alvo); cena.add(fill, fill.target);
}
function orbita(cam, alvo, dist, azDeg, elDeg) {
  const a = (azDeg * Math.PI) / 180, e = (elDeg * Math.PI) / 180;
  cam.position.set(alvo.x + dist * Math.cos(e) * Math.sin(a), alvo.y + dist * Math.sin(e), alvo.z + dist * Math.cos(e) * Math.cos(a));
  cam.lookAt(alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
}
// alvo projetado num ponto da tela: desloca a câmera no plano da imagem (enquadramento sem cortar conteúdo)
function enquadra(cam, alvo, dist, az, el, sx, sy) {
  orbita(cam, alvo, dist, az, el);
  const h = 2 * dist * Math.tan((cam.fov * Math.PI) / 360), w = h * cam.aspect;
  const dx = ((W / 2 - sx) / W) * w, dy = ((sy - H / 2) / H) * h;
  const dir = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3();
  cam.getWorldDirection(dir); rt.crossVectors(dir, cam.up).normalize(); up.crossVectors(rt, dir).normalize();
  const off = rt.multiplyScalar(dx).add(up.multiplyScalar(dy));
  cam.position.add(off); cam.updateMatrixWorld();
}
const proj = (cam, v) => { const p = v.clone().project(cam); return [(p.x + 1) * 0.5 * W, (1 - p.y) * 0.5 * H]; };

// ── HUD (SVG) e texto (HTML) ───────────────────────────────────────────────────────────────
const marca = (s) => s.replace(/\[([^\]]+)\]/g, '<span class="tarja">$1</span>');
function digita(s, lt, t0 = 0, cps = 30) {
  const k = Math.floor(Math.max(0, lt - t0) * cps);
  let out = "", c = 0, fim = true;
  for (const ch of s) {
    if (ch === "[") { out += '<span class="tarja">'; continue; }
    if (ch === "]") { out += "</span>"; continue; }
    if (c >= k) { fim = false; break; }
    out += ch === "|" ? "<br>" : ch; if (ch !== "|") c++;
  }
  if (!fim && (out.match(/<span/g) || []).length > (out.match(/<\/span>/g) || []).length) out += "</span>";
  return out + (fim ? "" : '<span class="cursor"></span>');
}
const surge = (lt, t0, d = 0.35) => { const k = oc(pr(lt, t0, d)); return `opacity:${r1(k * 100) / 100};transform:scale(${(0.94 + 0.06 * k).toFixed(4)});transform-origin:left center;`; };
// Rótulos com fio-guia: distribui à esquerda/direita da âncora, sem sobreposição, dentro de 72..960.
function rotulos(itens, lt, y0 = 600, y1 = 1330) {
  const esq = [], dir = [];
  for (const it of itens) (it.p[0] < (it.lado === "e" ? 1e9 : it.lado === "d" ? -1 : 516) ? esq : dir).push(it);
  let svg = "", html = "";
  for (const [col, lado] of [[esq, "e"], [dir, "d"]]) {
    col.sort((a, b) => a.p[1] - b.p[1]);
    let ult = y0 - 60;
    for (const it of col) { it.y = cl(Math.max(it.p[1], ult + 58), y0, y1); ult = it.y; }
    for (let i = col.length - 1, lim = y1; i >= 0; i--) { col[i].y = Math.min(col[i].y, lim); lim = col[i].y - 58; }
    for (const it of col) {
      const k = it.t0 === undefined ? 1 : oc(pr(lt, it.t0, 0.4));
      if (k <= 0) continue;
      const xr = lado === "e" ? 72 : 956, xe = lado === "e" ? 260 : 772;
      const cor = it.alerta ? "#C83E3B" : "#76823F";
      svg += `<polyline points="${r1(it.p[0])},${r1(it.p[1])} ${xe},${r1(it.y)} ${lado === "e" ? xr + 8 : xr - 8},${r1(it.y)}" fill="none" stroke="${cor}" stroke-width="2" opacity="${k}"/>`;
      svg += `<circle cx="${r1(it.p[0])}" cy="${r1(it.p[1])}" r="7" fill="#0B0D0A" stroke="${cor}" stroke-width="3" opacity="${k}"/>`;
      html += `<div class="rot3 ${it.alerta ? "al" : ""}" style="${lado === "e" ? "left:72px" : "right:124px"};top:${r1(it.y - 40)}px;opacity:${k}">${it.txt}</div>`;
    }
  }
  return { svg, html };
}
function retícula([x, y], r, cor = "#76823F", rot = "") {
  return `<g stroke="${cor}" fill="none" stroke-width="2.5"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>
    <line x1="${r1(x - r - 16)}" y1="${r1(y)}" x2="${r1(x - r + 8)}" y2="${r1(y)}"/><line x1="${r1(x + r - 8)}" y1="${r1(y)}" x2="${r1(x + r + 16)}" y2="${r1(y)}"/>
    <line x1="${r1(x)}" y1="${r1(y - r - 16)}" x2="${r1(x)}" y2="${r1(y - r + 8)}"/><line x1="${r1(x)}" y1="${r1(y + r - 8)}" x2="${r1(x)}" y2="${r1(y + r + 16)}"/></g>${rot}`;
}
// legenda em pílula escura centralizada na área segura (x 72..960 → centro 516)
function pilula(fala, lt, dur) {
  // mostra a frase em blocos de até ~7 palavras, distribuídos pelo beat (retemporizar pela gravação real)
  const pal = fala.split(" "), blocos = [];
  for (let i = 0; i < pal.length;) { let n = Math.min(7, pal.length - i); if (pal.length - i - n > 0 && pal.length - i - n < 3) n = pal.length - i; blocos.push(pal.slice(i, i + n).join(" ")); i += n; }
  const k = Math.min(blocos.length - 1, Math.floor((lt / Math.max(0.01, dur - 0.6)) * blocos.length));
  return `<div id="pilula"><span>${blocos[Math.max(0, k)]}</span></div>`;
}

// B2 — vista explodida (ESQUEMÁTICO): órbita 0°→30°; camadas do aparelho extensor saem para a frente; LCA/LCM/LCL
// em oliva. O valgo dinâmico aparece como RESULTANTE de vários fatores que entram juntos (revisão científica, ver
// ROTEIRO.md): controle de quadril e tronco (acima), tornozelo/dorsiflexão (abaixo) e técnica de aterrissagem (carga do
// solo). Sem vetor de "cisalhamento por quadríceps" e sem atribuir a causa a um músculo só. Nada aqui é medição.
// ev: tempos locais (s) dos pontos-chave da fala, retemporizados pela narração real.
function arco(y, r, a0, a1, raio, mat) {   // arco horizontal em volta do eixo y, com ponta no fim (a = ângulo a partir de +z)
  const g = new THREE.Group();
  if (Math.abs(a1 - a0) < 0.05) return g;
  const P = (a) => V(r * Math.sin(a), y, r * Math.cos(a)), pts = [];
  for (let i = 0; i <= 32; i++) pts.push(P(a0 + ((a1 - a0) * i) / 32));
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, raio, 14, false), mat);
  const fim = P(a1), tg = P(a1).sub(P(a1 - Math.sign(a1 - a0) * 0.02)).normalize();
  const pt = new THREE.Mesh(new THREE.ConeGeometry(raio * 2.8, raio * 7, 24), mat);
  pt.position.copy(fim).addScaledVector(tg, raio * 2.5); pt.quaternion.setFromUnitVectors(V(0, 1, 0), tg);
  g.add(tubo, pt);
  return sombra(g);
}
function b2(ctx, lt, ev) {
  const { cena, cam } = ctx;
  const alvo = V(0, -1.6, 2.0);
  cena.fog = new THREE.Fog(COR.bg, 400, 900);
  luzes(cena, 9, alvo);
  const ex = 0.55 * io(pr(lt, ev.explode, 2.2));   // explosão contida: o foco do beat são os fatores
  const az = lerp(0, 24, io(pr(lt, 0, 7.0)));
  const { g, ancoras } = joelho(ex, { frente: 0.3 });   // aparelho extensor quase no lugar: não disputa com os fatores
  cena.add(g);
  const itens = [];
  const add = (txt, v, t0, alerta = false, lado) => itens.push({ txt, v, t0, alerta, lado });
  add("LCA", ancoras.LCA, ev.ligamento, false, "d"); add("LCM", ancoras.LCM, ev.ligamento + 0.12, false, "e");
  add("LCL", ancoras.LCL, ev.ligamento + 0.24, false, "d");
  const ol = M.oliva(0.45), fat = [];
  // 1) quadril e tronco: controle do fêmur (giro em volta da diáfise, de cima)
  const kq = io(pr(lt, ev.quadril, 0.8));
  if (kq > 0) { g.add(arco(8.6, 2.6, 1.3, 1.3 - 2.4 * kq, 0.2, ol)); add("QUADRIL E TRONCO", V(-2.4, 8.6, 1.0), ev.quadril + 0.15, false, "e"); fat.push(V(0, 8.6, 2.6)); }
  // 2) tornozelo: dorsiflexão / giro da tíbia (de baixo)
  const kt = io(pr(lt, ev.tornozelo, 0.8));
  if (kt > 0) { g.add(arco(-8.6, 2.4, 1.3, 1.3 - 2.4 * kt, 0.2, ol)); add("TORNOZELO · DORSIFLEXÃO", V(-2.2, -8.6, 1.0), ev.tornozelo + 0.15, false, "e"); fat.push(V(0, -8.6, 2.4)); }
  // 3) aterrissagem: carga que sobe do solo (técnica)
  const ka = oc(pr(lt, ev.aterrissagem, 0.7));
  if (ka > 0) {
    g.add(seta(V(0.8, -16.0, 0), V(0.8, -16.0 + 4.4 * ka, 0), 0.22, ol));
    g.add(tracejada(V(-5, -16.1, 0), V(6, -16.1, 0), COR.ol, 0.8, 0.5, 0.35));
    add("ATERRISSAGEM · TÉCNICA", V(0.8, -13.8, 0), ev.aterrissagem + 0.15, false, "d"); fat.push(V(0.8, -11.8, 0));
  }
  // resultante: joelho para dentro (valgo dinâmico), único vetor vermelho
  const vk = oc(pr(lt, ev.valgo, 0.7));
  if (vk > 0) {
    g.add(seta(V(10.5, -0.4, 0.6), V(10.5 - 6.0 * vk, -0.4, 0.6), 0.32, M.alerta()));
    add("VALGO DINÂMICO", V(10.5 - 3.0 * vk, -0.4, 0.6), ev.valgo + 0.1, true, "d");
  }
  enquadra(cam, alvo, 168, az, 6, 516, 960);
  const r = rotulos(itens.map((it) => ({ ...it, p: proj(cam, it.v) })), lt, 640, 1330);
  // "entram juntos": fios tracejados de cada fator até o centro do joelho, quando o valgo aparece
  let svg = "";
  if (vk > 0) {
    const c = proj(cam, V(0, 0.4, 0.8));
    for (const v of fat) { const p = proj(cam, v); svg += `<line x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(c[0])}" y2="${r1(c[1])}" stroke="#76823F" stroke-width="2.5" stroke-dasharray="8 8" opacity="${r1(vk * 85) / 100}"/>`; }
  }
  return { svg: svg + r.svg, html: r.html, foco: cam.position.distanceTo(V(0, 0, 3.5)), abertura: 0.00018 };
}

window.Joelho3D = {
  // desenha a cena no <canvas id="gl"> para o tempo local lt; devolve o HUD (SVG) e os rótulos (HTML)
  render(lt, ev) {
    const ctx = palco();
    const o = b2(ctx, lt, ev);
    const comp = new EffectComposer(ctx.renderer, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }));
    comp.addPass(new RenderPass(ctx.cena, ctx.cam));
    comp.addPass(new BokehPass(ctx.cena, ctx.cam, { focus: o.foco, aperture: o.abertura, maxblur: 0.008 }));
    comp.addPass(new OutputPass());
    comp.render();
    return { svg: o.svg, html: o.html };
  },
};
