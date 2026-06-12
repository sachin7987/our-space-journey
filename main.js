/* ═══════════════════════════════════════════════════════════════
   💖  PERSONALIZE EVERYTHING HERE  💖
   ═══════════════════════════════════════════════════════════════ */
const CONFIG = {
  // The secret code: her day (06) + your day (28)
  CODE: "0628",

  HER_NAME: "My Love",
  YOUR_NAME: "Sachin",

  // One real planet per memory of your year together. Edit titles & text!
  MEMORIES: [
    {
      title: "The Day We Met",
      text: "A completely ordinary day on this little blue planet — until you smiled. The universe quietly rearranged itself, and nothing was ever ordinary again.",
      planet: "earthmap1k.jpg", color: 0x6fa8ff, moon: true, ring: false,
    },
    {
      title: "Our First Date",
      text: "I rehearsed a hundred things to say and forgot every one of them. You laughed at my nervousness, and that laugh became my favourite sound.",
      planet: "venusmap.jpg", color: 0xffc98a, moon: false, ring: false,
    },
    {
      title: "The Little Things",
      text: "Late-night calls. Shared food. Stupid jokes only we understand. Somewhere between all the little things, you became my whole world.",
      planet: "marsmap1k.jpg", color: 0xff8a5c, moon: false, ring: false,
    },
    {
      title: "Through the Storms",
      text: "We argued, we fixed it, we grew. Every storm we crossed only proved one thing — there is no version of my life without you in it.",
      planet: "jupitermap.jpg", color: 0xe8b88a, moon: true, ring: false,
    },
    {
      title: "One Whole Year",
      text: "365 days. Thousands of moments. One heart that is completely, hopelessly, permanently yours. And this journey is only beginning…",
      planet: "saturnmap.jpg", color: 0xf2d9a4, moon: false, ring: true,
    },
  ],

  NO_TEXTS: ["no", "are you sure? 🥺", "really?? 💔", "think again!", "the stars say yes…", "you can't catch me 😝", "just say YES!"],

  // whispered when she finds each star-shard during the hunt
  SHARD_WORDS: ["you…", "are…", "my whole universe ✦"],
};
/* ═══════════════════════════════════════════════════════════════ */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const CORRECT_CODE = CONFIG.CODE;
const $ = (id) => document.getElementById(id);

/* ───────────────────────── RENDERER / SCENE ───────────────────── */
const canvas = $("space");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x06030f, 0.00045);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 0, 26);
const camLook = new THREE.Vector3(0, 0, -100);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
// gentle bloom: only truly bright things (sun, shards, fireworks) glow — planets stay crisp
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.55, 0.35, 0.55);
composer.addPass(bloom);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

scene.add(new THREE.AmbientLight(0x404a5c, 1.1));
const sunLight = new THREE.DirectionalLight(0xfff2dd, 2.4);
sunLight.position.set(-160, 90, 120);
scene.add(sunLight);
const fillLight = new THREE.DirectionalLight(0x8899bb, 0.5);
fillLight.position.set(140, -40, -80);
scene.add(fillLight);

/* real planet textures (NASA-style maps) */
const TEX_BASE = "https://cdn.jsdelivr.net/gh/jeromeetienne/threex.planets@master/images/";
const texLoader = new THREE.TextureLoader();
texLoader.setCrossOrigin("anonymous");
function applyMap(material, file, onLoad) {
  texLoader.load(TEX_BASE + file, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    material.map = t;
    material.color.set(0xffffff);
    material.needsUpdate = true;
    onLoad?.(t);
  });
}

/* ───────────────────────── TWEEN HELPER ───────────────────────── */
const tweens = [];
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function tween(dur, onUpdate, onDone, ease = easeInOut) {
  tweens.push({ start: performance.now(), dur, onUpdate, onDone, ease });
}
function updateTweens(now) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    const t = Math.min((now - tw.start) / tw.dur, 1);
    tw.onUpdate(tw.ease(t));
    if (t >= 1) {
      tweens.splice(i, 1);
      tw.onDone?.();
    }
  }
}

function flyTo(pos, look, dur, onDone) {
  const p0 = camera.position.clone();
  const l0 = camLook.clone();
  tween(dur, (t) => {
    camera.position.lerpVectors(p0, pos, t);
    camLook.lerpVectors(l0, look, t);
  }, onDone);
}

/* ───────────────────────── STARFIELD ──────────────────────────── */
function makeCircleTexture(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
/* crisp star point: hard bright core, very short falloff */
const starTexture = makeCircleTexture([[0, "rgba(255,255,255,1)"], [0.18, "rgba(255,255,255,.95)"], [0.42, "rgba(255,255,255,.25)"], [1, "rgba(255,255,255,0)"]]);

const STAR_COUNT = 9000;
{
  const pos = new Float32Array(STAR_COUNT * 3);
  const col = new Float32Array(STAR_COUNT * 3);
  const palette = [new THREE.Color(0xffffff), new THREE.Color(0xcfd8ff), new THREE.Color(0xffe3ec), new THREE.Color(0xfff3d6)];
  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 18 + Math.random() * 420;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.sin(a) * r * 0.8;
    pos[i * 3 + 2] = 80 - Math.random() * 1180;
    const c = palette[Math.floor(Math.random() * palette.length)];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 1.2, map: starTexture, vertexColors: true, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  scene.add(new THREE.Points(geo, mat));
}

/* a few brighter "hero" stars */
{
  const N = 260;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 60 + Math.random() * 400;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.sin(a) * r * 0.8;
    pos[i * 3 + 2] = 80 - Math.random() * 1180;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
    size: 2.6, map: starTexture, color: 0xffffff, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending,
  })));
}

/* ─────────────────── MILKY WAY BAND (crisp particles) ─────────── */
{
  const N = 5200;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const tints = [new THREE.Color(0xbfd0ff), new THREE.Color(0xffffff), new THREE.Color(0xffe7c4), new THREE.Color(0xd9c4ff)];
  for (let i = 0; i < N; i++) {
    // flattened band sweeping diagonally across the deep background
    const t = Math.random() * 2 - 1;
    const spread = Math.pow(Math.random(), 2.2) * 90 * (Math.random() < 0.5 ? 1 : -1);
    pos[i * 3] = t * 900 + spread * 0.4;
    pos[i * 3 + 1] = t * 260 + spread;
    pos[i * 3 + 2] = -650 - Math.random() * 500;
    const c = tints[Math.floor(Math.random() * tints.length)];
    const dim = 0.35 + Math.random() * 0.65;
    col.set([c.r * dim, c.g * dim, c.b * dim], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
    size: 1.5, map: starTexture, vertexColors: true, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85,
  })));
}

/* ───────────────────────── THE SUN ────────────────────────────── */
const sunGroup = new THREE.Group();
sunGroup.position.set(-340, 70, -560);
{
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffb84d });
  applyMap(sunMat, "sunmap.jpg", () => sunMat.color.set(0xffd9a0));
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(64, 48, 48), sunMat);
  sunGroup.add(sunMesh);

  const coronaTex = makeCircleTexture([[0, "rgba(255,190,90,.85)"], [0.25, "rgba(255,150,60,.30)"], [0.6, "rgba(255,120,50,.08)"], [1, "rgba(255,120,50,0)"]]);
  const corona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: coronaTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  corona.scale.set(300, 300, 1);
  sunGroup.add(corona);
  sunGroup.userData.mesh = sunMesh;
}
scene.add(sunGroup);

/* ───────────────────────── MEMORY PLANETS ─────────────────────── */
const planets = [];
CONFIG.MEMORIES.forEach((mem, i) => {
  const group = new THREE.Group();
  const side = i % 2 === 0 ? 1 : -1;
  group.position.set(side * 30, (Math.random() - 0.5) * 14, -130 - i * 115);

  const color = new THREE.Color(mem.color);
  const radius = 9 + Math.random() * 3;

  // real texture map — starts tinted, becomes photorealistic once loaded
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0 });
  applyMap(mat, mem.planet);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 64), mat);
  planet.rotation.z = (Math.random() - 0.5) * 0.4; // natural axial tilt
  group.add(planet);

  // thin atmosphere halo, tight to the surface so it stays crisp
  const rgb = `${Math.round(color.r * 255)},${Math.round(color.g * 255)},${Math.round(color.b * 255)}`;
  const glowTex = makeCircleTexture([[0, `rgba(${rgb},0)`], [0.62, `rgba(${rgb},0)`], [0.72, `rgba(${rgb},.30)`], [0.82, `rgba(${rgb},.10)`], [1, `rgba(${rgb},0)`]]);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85,
  }));
  glow.scale.set(radius * 2.9, radius * 2.9, 1);
  group.add(glow);

  if (mem.ring) {
    // Saturn's real ring: remap UVs radially so the strip texture wraps correctly
    const ringGeo = new THREE.RingGeometry(radius * 1.35, radius * 2.3, 96);
    const vp = ringGeo.attributes.position;
    const v3 = new THREE.Vector3();
    const mid = radius * 1.82;
    for (let v = 0; v < vp.count; v++) {
      v3.fromBufferAttribute(vp, v);
      ringGeo.attributes.uv.setXY(v, v3.length() < mid ? 0 : 1, 1);
    }
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xcdb893, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false,
    });
    texLoader.load(TEX_BASE + "saturnringcolor.jpg", (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      ringMat.map = t;
      ringMat.color.set(0xffffff);
      ringMat.needsUpdate = true;
    });
    texLoader.load(TEX_BASE + "saturnringpattern.gif", (t) => {
      ringMat.alphaMap = t;
      ringMat.needsUpdate = true;
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.3;
    ring.rotation.y = 0.25;
    group.add(ring);
  }

  let moon = null;
  if (mem.moon) {
    const moonMat = new THREE.MeshStandardMaterial({ color: 0xb8b4c4, roughness: 1 });
    applyMap(moonMat, "moonmap1k.jpg");
    moon = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.24, 32, 32), moonMat);
    group.add(moon);
  }

  scene.add(group);
  planets.push({ group, planet, moon, radius, spin: 0.0016 + Math.random() * 0.0022, moonAngle: Math.random() * 6 });
});

/* viewpoint for each planet */
function planetView(i) {
  const p = planets[i].group.position;
  const pos = new THREE.Vector3(p.x * 0.42, p.y + 5, p.z + 36);
  return { pos, look: p.clone() };
}

/* ───────────────────────── HEART NEBULA ───────────────────────── */
const HEART_CENTER = new THREE.Vector3(0, 2, -780);
const HEART_COUNT = 3200;
let heartProgress = 0;       // 0 = scattered cloud, 1 = heart shape
let heartActive = false;

const heartGeo = new THREE.BufferGeometry();
const heartStart = new Float32Array(HEART_COUNT * 3);
const heartTarget = new Float32Array(HEART_COUNT * 3);
const heartPos = new Float32Array(HEART_COUNT * 3);
const heartCol = new Float32Array(HEART_COUNT * 3);
{
  const pink = new THREE.Color(0xff7da6);
  const gold = new THREE.Color(0xffd9a0);
  for (let i = 0; i < HEART_COUNT; i++) {
    // scattered cloud start
    const r = 30 + Math.random() * 90;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    heartStart[i * 3] = r * Math.sin(ph) * Math.cos(th);
    heartStart[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    heartStart[i * 3 + 2] = r * Math.cos(ph) * 0.6;

    // classic heart curve, with depth + jitter
    const t = Math.random() * Math.PI * 2;
    const scale = 1.05 * (0.55 + Math.random() * 0.45); // fill inside, not just outline
    const hx = 16 * Math.pow(Math.sin(t), 3) * scale;
    const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
    heartTarget[i * 3] = hx + (Math.random() - 0.5) * 1.6;
    heartTarget[i * 3 + 1] = hy + (Math.random() - 0.5) * 1.6;
    heartTarget[i * 3 + 2] = (Math.random() - 0.5) * 7;

    const c = pink.clone().lerp(gold, Math.random() * 0.8);
    heartCol.set([c.r, c.g, c.b], i * 3);
  }
  heartPos.set(heartStart);
  heartGeo.setAttribute("position", new THREE.BufferAttribute(heartPos, 3));
  heartGeo.setAttribute("color", new THREE.BufferAttribute(heartCol, 3));
}
const heartPoints = new THREE.Points(heartGeo, new THREE.PointsMaterial({
  size: 0.85, map: starTexture, vertexColors: true, transparent: true,
  depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
}));
heartPoints.position.copy(HEART_CENTER);
scene.add(heartPoints);

function updateHeart(now) {
  if (!heartActive) return;
  const beat = heartProgress >= 1 ? 1 + 0.055 * Math.sin(now * 0.0045) : 1;
  for (let i = 0; i < HEART_COUNT * 3; i++) {
    heartPos[i] = (heartStart[i] + (heartTarget[i] - heartStart[i]) * heartProgress) * beat;
  }
  heartGeo.attributes.position.needsUpdate = true;
  heartPoints.rotation.y = Math.sin(now * 0.0003) * 0.25;
}

/* ───────────────────────── FIREWORKS ──────────────────────────── */
const fireworks = [];
const fwColors = [0xffd166, 0xff8fb3, 0xb89cff, 0x7be0ff, 0xffffff];

function spawnFirework() {
  const count = 240;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const vel = [];
  const origin = new THREE.Vector3(
    camera.position.x + (Math.random() - 0.5) * 120,
    camera.position.y + (Math.random() - 0.3) * 70,
    camera.position.z - 70 - Math.random() * 80
  );
  for (let i = 0; i < count; i++) {
    pos.set([origin.x, origin.y, origin.z], i * 3);
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    const sp = 0.25 + Math.random() * 0.55;
    vel.push(new THREE.Vector3(
      sp * Math.sin(ph) * Math.cos(th),
      sp * Math.sin(ph) * Math.sin(th),
      sp * Math.cos(ph)
    ));
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    size: 1.5, map: starTexture, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, color: fwColors[Math.floor(Math.random() * fwColors.length)],
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  fireworks.push({ points, vel, life: 1 });
}

function updateFireworks() {
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const fw = fireworks[i];
    fw.life -= 0.011;
    const arr = fw.points.geometry.attributes.position.array;
    for (let j = 0; j < fw.vel.length; j++) {
      arr[j * 3] += fw.vel[j].x;
      arr[j * 3 + 1] += fw.vel[j].y - 0.035; // gravity
      arr[j * 3 + 2] += fw.vel[j].z;
      fw.vel[j].multiplyScalar(0.985);
    }
    fw.points.geometry.attributes.position.needsUpdate = true;
    fw.points.material.opacity = Math.max(fw.life, 0);
    if (fw.life <= 0) {
      scene.remove(fw.points);
      fw.points.geometry.dispose();
      fw.points.material.dispose();
      fireworks.splice(i, 1);
    }
  }
}

/* ───────────────────────── OVERLAY FLOW ───────────────────────── */
function showOverlay(id) {
  document.querySelectorAll(".overlay.active").forEach((ov) => {
    ov.classList.add("leaving");
    setTimeout(() => ov.classList.remove("active", "leaving"), 700);
  });
  if (id) setTimeout(() => $(id).classList.add("active"), 720);
}

/* ── flashlight hunt ── */
const huntDark = $("huntDark");
const huntField = $("huntField");
const isPreview = location.hash.includes("preview");
const LIGHT_RADIUS = 150;
let shardsFound = 0;
const shardEls = [];

function spawnShards() {
  const spots = [
    { x: 8 + Math.random() * 22, y: 20 + Math.random() * 28 },   // upper-left zone
    { x: 62 + Math.random() * 28, y: 26 + Math.random() * 30 },  // upper-right zone
    { x: 28 + Math.random() * 40, y: 62 + Math.random() * 22 },  // lower-middle zone
  ];
  spots.forEach((spot, i) => {
    const el = document.createElement("div");
    el.className = "shard";
    el.textContent = "✦";
    el.style.left = spot.x + "%";
    el.style.top = spot.y + "%";
    el.style.opacity = "0";
    el.addEventListener("click", () => findShard(el, i));
    huntField.appendChild(el);
    shardEls.push(el);
  });
}

function moveLight(e) {
  huntDark.style.setProperty("--lx", e.clientX + "px");
  huntDark.style.setProperty("--ly", e.clientY + "px");
  huntDark.style.setProperty("--r", LIGHT_RADIUS + "px");
  // shards only become visible inside the light
  for (const el of shardEls) {
    if (el.classList.contains("found")) continue;
    const r = el.getBoundingClientRect();
    const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    el.style.opacity = Math.max(0, 1 - d / (LIGHT_RADIUS * 1.15)).toFixed(2);
  }
}
$("ov-hunt").addEventListener("pointermove", moveLight);
$("ov-hunt").addEventListener("pointerdown", moveLight);

function findShard(el, i) {
  if (el.classList.contains("found")) return;
  if (!isPreview && parseFloat(el.style.opacity) < 0.2) return; // must actually shine light on it
  el.style.opacity = "1";
  el.classList.add("found");
  shardsFound++;

  const count = $("huntCount");
  count.textContent = `✦ ${shardsFound} / ${shardEls.length}`;
  count.classList.remove("bump");
  void count.offsetWidth;
  count.classList.add("bump");

  const toast = $("shardToast");
  toast.textContent = CONFIG.SHARD_WORDS[i] ?? "✦";
  toast.classList.remove("show");
  void toast.offsetWidth;
  toast.classList.add("show");

  if (shardsFound === shardEls.length) {
    setTimeout(() => {
      huntDark.classList.add("lifted");
      $("keyForge").classList.add("show");
    }, 1600);
  }
}

$("startHuntBtn").addEventListener("click", () => {
  spawnShards();
  showOverlay("ov-hunt");
});
$("forgeNextBtn").addEventListener("click", () => showOverlay("ov-lock"));

/* ── lock screen ── */
const codeSlots = $("codeSlots");
for (let i = 0; i < CORRECT_CODE.length; i++) {
  const s = document.createElement("div");
  s.className = "slot" + (i === 2 ? " gap" : "");
  codeSlots.appendChild(s);
}
const slots = [...codeSlots.children];
let entered = "";
let unlocked = false;

function renderSlots() {
  slots.forEach((s, i) => {
    s.textContent = entered[i] ?? "";
    s.classList.toggle("filled", i < entered.length);
  });
}

function pressKey(key) {
  if (unlocked) return;
  if (key === "clear") { entered = ""; renderSlots(); return; }
  if (key === "back") { entered = entered.slice(0, -1); renderSlots(); return; }
  if (entered.length >= CORRECT_CODE.length) return;
  entered += key;
  renderSlots();
  if (entered.length === CORRECT_CODE.length) checkCode();
}

function checkCode() {
  const msg = $("lockMsg");
  if (entered === CORRECT_CODE) {
    unlocked = true;
    msg.textContent = "✦ code accepted — engines warming up ✦";
    msg.className = "lock-msg success";
    setTimeout(startCountdown, 900);
  } else {
    const lines = [
      "the stars don't recognise that code…",
      "so close — try again, my love",
      "this ship launches for only one heart",
    ];
    msg.textContent = lines[Math.floor(Math.random() * lines.length)];
    msg.className = "lock-msg error";
    codeSlots.classList.remove("shake");
    void codeSlots.offsetWidth;
    codeSlots.classList.add("shake");
    setTimeout(() => { entered = ""; renderSlots(); }, 650);
  }
}

$("keypad").addEventListener("click", (e) => {
  if (e.target.dataset.key) pressKey(e.target.dataset.key);
});
document.addEventListener("keydown", (e) => {
  if (!$("ov-lock").classList.contains("active")) return;
  if (/^[0-9]$/.test(e.key)) pressKey(e.key);
  if (e.key === "Backspace") pressKey("back");
  if (e.key === "Escape") pressKey("clear");
});

/* ── countdown → warp ── */
function startCountdown() {
  $("grantedText").textContent = `ACCESS GRANTED — welcome aboard, ${CONFIG.HER_NAME}`;
  showOverlay("ov-countdown");
  let n = 3;
  const num = $("countdownNum");
  num.textContent = n;
  const iv = setInterval(() => {
    n--;
    if (n === 0) {
      clearInterval(iv);
      startWarp();
    } else {
      num.textContent = n;
      num.style.animation = "none";
      void num.offsetWidth;
      num.style.animation = "";
    }
  }, 1000);
}

function startWarp() {
  showOverlay("ov-warp");
  // FOV kick + hyperspace dash
  tween(3400, (t) => {
    camera.fov = 62 + Math.sin(t * Math.PI) * 32;
    camera.updateProjectionMatrix();
  });
  flyTo(new THREE.Vector3(0, 2, -70), new THREE.Vector3(0, 0, -400), 3400, () => {
    arriveAtPlanet(0);
  });
}

/* ── memory planets ── */
let memoryIndex = -1;

function arriveAtPlanet(i) {
  memoryIndex = i;
  const v = planetView(i);
  flyTo(v.pos, v.look, 2600, () => {
    const mem = CONFIG.MEMORIES[i];
    $("memoryIndex").textContent = `CHAPTER ${String(i + 1).padStart(2, "0")} / ${String(CONFIG.MEMORIES.length).padStart(2, "0")}`;
    $("memoryTitle").textContent = mem.title;
    $("memoryText").textContent = mem.text;
    $("memoryNextBtn").textContent = i === CONFIG.MEMORIES.length - 1
      ? "there's one more place to see →"
      : "continue the journey →";
    const card = $("memoryCard");
    card.classList.remove("swap");
    void card.offsetWidth;
    card.classList.add("swap");
    showOverlay("ov-memory");
  });
}

$("memoryNextBtn").addEventListener("click", () => {
  showOverlay(null);
  if (memoryIndex < CONFIG.MEMORIES.length - 1) {
    arriveAtPlanet(memoryIndex + 1);
  } else {
    enterHeartNebula();
  }
});

/* ── heart nebula ── */
function enterHeartNebula() {
  heartActive = true;
  tween(1500, (t) => { heartPoints.material.opacity = t * 0.95; });
  flyTo(
    new THREE.Vector3(0, 1, HEART_CENTER.z + 68),
    HEART_CENTER.clone().add(new THREE.Vector3(0, -10, 0)), // aim low → heart sits high in frame
    3800,
    () => {
      tween(2600, (t) => { heartProgress = t; }, () => {
        $("heartLine").textContent = "After travelling the whole universe…";
        $("heartSub").textContent = `every star map still leads me back to you, ${CONFIG.HER_NAME}.`;
        showOverlay("ov-heart");
      }, easeOut);
    }
  );
}

$("heartNextBtn").addEventListener("click", () => {
  showOverlay("ov-proposal");
});

/* ── the question ── */
const yesBtn = $("yesBtn");
const noBtn = $("noBtn");
let noTries = 0;
let saidYes = false;

const STICKER = (code) => `https://fonts.gstatic.com/s/e/notoemoji/latest/${code}/512.gif`;
const SAD_STICKERS = ["1f97a", "1f622", "1f62d", "1f614"]; // 🥺 😢 😭 😔 — reacts as she chases "no"
const RAIN_STICKERS = ["1f60d", "1f970", "1f618", "1f496", "1f389", "1f917"]; // 😍 🥰 😘 💖 🎉 🤗

function dodge() {
  if (saidYes) return;
  noTries++;
  noBtn.textContent = CONFIG.NO_TEXTS[Math.min(noTries, CONFIG.NO_TEXTS.length - 1)];

  // "no" is uncatchable until she says yes
  noBtn.classList.add("runaway");
  const pad = 24;
  noBtn.style.left = pad + Math.random() * (window.innerWidth - noBtn.offsetWidth - pad * 2) + "px";
  noBtn.style.top = pad + Math.random() * (window.innerHeight - noBtn.offsetHeight - pad * 2) + "px";
  yesBtn.style.transform = `scale(${1 + Math.min(noTries, 8) * 0.12})`;

  // the sticker gets sadder every time she tries
  const sticker = $("propSticker");
  sticker.src = STICKER(SAD_STICKERS[Math.min(noTries, SAD_STICKERS.length - 1)]);
  sticker.classList.remove("pop");
  void sticker.offsetWidth;
  sticker.classList.add("pop");
  $("noTease").textContent = noTries < 3 ? "nice try 😌 that button doesn't work yet" : "say YES first, then we'll talk 😝";
}
noBtn.addEventListener("mouseenter", dodge);
noBtn.addEventListener("click", dodge);
noBtn.addEventListener("touchstart", (e) => { e.preventDefault(); dodge(); }, { passive: false });
noBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); dodge(); });

function stickerRain() {
  const iv = setInterval(() => {
    const img = document.createElement("img");
    img.className = "fsticker";
    img.src = STICKER(RAIN_STICKERS[Math.floor(Math.random() * RAIN_STICKERS.length)]);
    img.style.left = Math.random() * 92 + "vw";
    img.style.width = 54 + Math.random() * 52 + "px";
    img.style.animationDuration = 4.5 + Math.random() * 4 + "s";
    document.body.appendChild(img);
    img.addEventListener("animationend", () => img.remove());
  }, 380);
  setTimeout(() => clearInterval(iv), 25000);
}

yesBtn.addEventListener("click", () => {
  saidYes = true;
  noBtn.style.display = "none";
  $("foreverText").textContent = `${CONFIG.HER_NAME} + ${CONFIG.YOUR_NAME} — year one of forever, complete.`;
  $("signedText").textContent = `“In every universe, I would still choose you.”`;
  showOverlay("ov-yes");
  bloom.strength = 1.35;
  stickerRain();
  const iv = setInterval(spawnFirework, 480);
  setTimeout(() => clearInterval(iv), 30000);
});

/* ───────────────────────── MUSIC ──────────────────────────────── */
const music = $("bgMusic");
const musicToggle = $("musicToggle");
musicToggle.addEventListener("click", () => {
  if (music.paused) {
    music.play().then(() => musicToggle.classList.remove("off"))
      .catch(() => { musicToggle.title = "Add assets/music.mp3 to enable music"; });
  } else {
    music.pause();
    musicToggle.classList.add("off");
  }
});

/* ───────────────────────── PARALLAX ───────────────────────────── */
const pointer = { x: 0, y: 0 };
window.addEventListener("pointermove", (e) => {
  pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

/* ───────────────────────── MAIN LOOP ──────────────────────────── */
const lookWithParallax = new THREE.Vector3();

function animate(now) {
  requestAnimationFrame(animate);
  updateTweens(now);

  sunGroup.userData.mesh.rotation.y += 0.0006;
  for (const p of planets) {
    p.planet.rotation.y += p.spin;
    if (p.moon) {
      p.moonAngle += 0.006;
      p.moon.rotation.y += 0.003;
      p.moon.position.set(
        Math.cos(p.moonAngle) * p.radius * 2.1,
        Math.sin(p.moonAngle * 0.7) * p.radius * 0.4,
        Math.sin(p.moonAngle) * p.radius * 2.1
      );
    }
  }

  updateHeart(now);
  updateFireworks();

  // gentle breathing drift + pointer parallax
  const driftX = Math.sin(now * 0.00045) * 0.6;
  const driftY = Math.cos(now * 0.0006) * 0.4;
  lookWithParallax.set(
    camLook.x + pointer.x * 6 + driftX,
    camLook.y - pointer.y * 4 + driftY,
    camLook.z
  );
  camera.lookAt(lookWithParallax);

  composer.render();
}
requestAnimationFrame(animate);

/* ───────────────────────── BOOT ───────────────────────────────── */
window.addEventListener("load", () => {
  setTimeout(() => showOverlay("ov-intro"), 1400);
});

/* preview autopilot: open with #preview to watch the whole journey hands-free */
if (isPreview) {
  setInterval(() => {
    if ($("ov-hunt").classList.contains("active") && shardsFound < shardEls.length) {
      shardEls.find((s) => !s.classList.contains("found"))?.click();
      return;
    }
    if ($("ov-lock").classList.contains("active") && !unlocked) {
      if (entered.length === 0) CORRECT_CODE.split("").forEach(pressKey);
      return;
    }
    document.querySelector(".overlay.active .btn")?.click();
  }, 4000);
}
