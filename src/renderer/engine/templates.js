// Modèles d'affiches Heliance Creator. Chaque modèle génère des calques éditables,
// reliés aux champs du contenu ({event}, {p1}…) pour rester modifiables depuis le panneau Contenu.
import { EMBLEM_RATIO } from './scene.js';

// ---------------------------------------------------------------- fabriques de calques
const text = o => ({ type: 'text', name: o.name || 'Texte', fontRole: 'display', font: 'Space Grotesk', weight: 700, size: 40, color: '$text', align: 'center', spacing: 0, upper: false, autoFit: true, lineHeight: 1.1, x: 0, y: 0, w: 400, rot: 0, ...o });
const shape = o => ({ type: 'shape', name: o.name || 'Forme', fill: null, stroke: null, strokeWidth: 2, rot: 0, ...o });
const image = o => ({ type: 'image', name: o.name || 'Image', fit: 'contain', anchor: 'bottom', rot: 0, ...o });
const effect = o => ({ type: 'effect', name: o.name || 'Effet', locked: true, rot: 0, seed: 7, ...o });
const emblem = o => ({ type: 'emblem', name: 'Logo de la structure', asset: 'u:logo', rot: 0, ...o });
const ctext = (cx, y, w, o) => text({ x: cx - w / 2, w, y, ...o });

const scriptT = (o) => text({ fontRole: 'script', font: 'Great Vibes', weight: 400, upper: false, ascent: 0.95, ...o });
const glowFx = (color = '$glow', blur = 28, opacity = 0.75) => ({ glow: { on: true, color, blur, opacity } });

// Fond commun à la DA : nuit profonde, halo discret, poussière d'étoiles, coins de cadre et mentions.
function base(ctx, o = {}) {
  const { W, H, u } = ctx;
  const L = [
    { type: 'bg', name: 'Fond', locked: true, mode: 'linear', c1: '$bg2', c2: '$bg', x: 0, y: 0, w: W, h: H },
    effect({ name: 'Halo', effect: 'glow', color: '$glow', amount: (o.glow ?? 0.55) * 0.55, themed: true, x: W * 0.5 - W * 0.55, y: H * (o.glowY ?? 0.3) - W * 0.45, w: W * 1.1, h: W * 0.9 }),
    effect({ name: 'Poussière d\'étoiles', effect: 'stars', color: '$white', amount: o.stars ?? 0.1, seed: 21, full: true, x: 0, y: 0, w: W, h: H }),
  ];
  if (o.bottomGlow !== false) L.push(effect({ name: 'Halo bas', effect: 'glow', color: '$glow', amount: 0.12, themed: true, x: -W * 0.2, y: H * 0.78, w: W * 1.4, h: H * 0.4 }));
  return L;
}
function frame(ctx, labels = {}) {
  const { W, H, u } = ctx;
  const m = Math.min(W, H) * 0.046;
  const lab = { size: 22 * u, weight: 500, spacing: 0.16, color: '$muted', upper: true, fontRole: 'body' };
  const L = [shape({ name: 'Coins de cadre', shape: 'brackets', stroke: '$line', strokeWidth: 2.2, len: 46 * u / Math.min(W - 2 * m, H - 2 * m), x: m, y: m, w: W - 2 * m, h: H - 2 * m, locked: true })];
  const ix = m + 42 * u, iy = m + 40 * u, iw = W * 0.4;
  if (labels.tl) L.push(text({ name: 'Mention haut gauche', ...lab, align: 'left', x: ix, y: iy, w: iw, tpl: labels.tl }));
  if (labels.tr) L.push(text({ name: 'Mention haut droite', ...lab, align: 'right', x: W - ix - iw, y: iy, w: iw, tpl: labels.tr }));
  const by = H - m - 40 * u - 22 * u;
  if (labels.bl) {
    L.push(shape({ name: 'Étoile bas gauche', shape: 'star', fill: '$muted', x: ix - 4 * u, y: by + 2 * u, w: 16 * u, h: 20 * u }));
    L.push(text({ name: 'Mention bas gauche', ...lab, align: 'left', x: ix + 28 * u, y: by, w: iw, tpl: labels.bl }));
  }
  if (labels.br) {
    L.push(text({ name: 'Mention bas droite', ...lab, align: 'right', x: W - ix - 28 * u - iw, y: by, w: iw, tpl: labels.br }));
    L.push(shape({ name: 'Étoile bas droite', shape: 'star', fill: '$muted', x: W - ix - 12 * u, y: by + 2 * u, w: 16 * u, h: 20 * u }));
  }
  if (labels.bc !== false) L.push(shape({ name: 'Barres', shape: 'slashes', stroke: '$muted', strokeWidth: 1.6, count: 4, x: W / 2 - 28 * u, y: by + 1 * u, w: 56 * u, h: 22 * u }));
  return L;
}
// Finition « photo » : étalonnage, halo des lumières, vignette et grain.
const finish = ctx => [
  effect({ name: 'Étalonnage', effect: 'grade', color: '$glow', amount: 0.4, full: true, x: 0, y: 0, w: ctx.W, h: ctx.H }),
  effect({ name: 'Éclaircie', effect: 'lift', color: '$glow', amount: 0, full: true, x: 0, y: 0, w: ctx.W, h: ctx.H }),
  effect({ name: 'Bloom (halo des lumières)', effect: 'bloom', amount: 0.3, full: true, x: 0, y: 0, w: ctx.W, h: ctx.H }),
  effect({ name: 'Vignette', effect: 'vignette', color: '#000000', amount: 0.6, full: true, x: 0, y: 0, w: ctx.W, h: ctx.H }),
  effect({ name: 'Grain', effect: 'grain', amount: 0.22, full: true, x: 0, y: 0, w: ctx.W, h: ctx.H }),
];
// Scène : sol réfléchissant et fumée sur les côtés (derrière les personnages)
const stage = (ctx, floorY, o = {}) => [
  effect({ name: 'Sol', effect: 'floor', color: '$glow', amount: o.floor ?? 0.8, themed: true, x: 0, y: floorY, w: ctx.W, h: ctx.H - floorY }),
  effect({ name: 'Fumée', ...(o.noSmoke ? { visible: false } : {}), effect: 'smoke', color: '$glow', amount: o.smoke ?? 0.4, themed: true, sides: 0.75, seed: 5, x: -ctx.W * 0.05, y: floorY - ctx.H * 0.32, w: ctx.W * 1.1, h: ctx.H * 0.42 }),
];
const frontSmoke = (ctx, y, a = 0.2) => effect({ name: 'Fumée (premier plan)', effect: 'smoke', color: '$glow', amount: a, themed: true, sides: 0.3, seed: 9, x: -ctx.W * 0.05, y, w: ctx.W * 1.1, h: ctx.H - y });
const gameName = ctx => ({ rl: 'ROCKET LEAGUE', fortnite: 'FORTNITE' }[ctx.game] || 'VALORANT');

// Titre à deux mots : variante manuscrite + gras, et variante classique (bascule globale).
function title2(ctx, cx, y, o) {
  const { W, u } = ctx;
  const w = o.w || W * 0.84, s = o.scale || 1, al = o.align || 'center';
  const x = al === 'center' ? cx - w / 2 : cx;
  return [
    scriptT({ name: 'Titre manuscrit', variant: 'script', tpl: o.w1, x, y: y - 190 * u * s, w, size: 200 * u * s, align: al, fx: glowFx('$white', 18, 0.45) }),
    text({ name: 'Titre gras', variant: 'script', tpl: o.w2, upper: true, x, y: y + 30 * u * s, w, size: 168 * u * s, weight: 700, align: al, spacing: 0.01 }),
    text({ name: 'Titre', variant: 'plain', tpl: o.plain, upper: true, x, y: y - 20 * u * s, w, size: 150 * u * s, weight: 700, align: al, fx: glowFx('$glow', 30, 0.6) }),
  ];
}

function emblemAt(cx, cy, h, o = {}) {
  const w = h * EMBLEM_RATIO;
  return emblem({ x: cx - w / 2, y: cy - h / 2, w, h, fx: o.glow === false ? undefined : glowFx('$glow', 40, 0.35), ...o });
}

// Battle Bus (Fortnite) : décor 3D qui traverse le ciel de l'affiche, avec sa traînée de lumière derrière lui. Absent des autres jeux et sans la 3D.
// box : cadre du rendu ; o.dir : sens du vol (1 = vers la droite, -1 = vers la gauche) ; o.rotY / camPitch / roll / pitch : orientation ; o.rot : inclinaison dans l'image.
const BUS_LIGHT = { key: { color: '#eef2ff', intensity: 1.8, angle: -40 }, rim: { color: '$glow', intensity: 5.5, angle: 160 }, fill: { color: '#c9d4ff', intensity: 0.35 }, ambient: { color: '#8ea3e8', intensity: 0.45 }, envLight: 0.9, exposure: 1.08 };
function battleBus(ctx, box, o = {}) {
  if (ctx.game !== 'fortnite' || !ctx.use3d) return [];
  // traînée : son bout lumineux colle à l'arrière de la caisse du bus (30 % / 78 % du cadre), en suivant l'inclinaison du calque
  const dir = o.dir ?? 1, tw = box.w * (o.trailLen ?? 1.1), th = box.h * 0.3, a = (o.rot || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const rx = box.w * ((dir > 0 ? 0.3 : 0.7) - 0.5), ry = box.h * ((o.trailY ?? 0.78) - 0.5);
  const px = box.x + box.w / 2 + rx * ca - ry * sa, py = box.y + box.h / 2 + rx * sa + ry * ca, d = -dir * tw / 2;   // arrière du bus, puis centre de la traînée derrière lui
  const trail = o.trail === false ? null : effect({ name: 'Traînée du Battle Bus', busFx: true, effect: 'trail', dir, color: '$glow', amount: o.trail ?? 0.6, themed: true,
    x: px + d * ca - tw / 2, y: py + d * sa - th / 2, w: tw, h: th, rot: o.rot || 0 });
  // halo de lumière doux derrière le bus (le détache du fond, comme un éclairage d'atmosphère)
  const clouds = o.clouds === false ? null : effect({ name: 'Halo du Battle Bus', busFx: true, effect: 'glow', color: '$glow', amount: (o.clouds ?? 0.3) * 0.9, themed: true,
    x: box.x - box.w * 0.15, y: box.y + box.h * 0.05, w: box.w * 1.3, h: box.h * 1.0 });
  return [trail, clouds, {
    type: 'model', name: 'Battle Bus', model: 'g:fortnite:battlebus', ...box, rot: o.rot || 0,
    rotY: o.rotY ?? (dir > 0 ? 58 : -58),   // rotY > 0 : l'avant du bus regarde vers la droite
    camPitch: o.camPitch ?? -4, roll: o.roll ?? 0, pitch: o.pitch ?? 0, zoom3d: 1, target: 0.5, fov: o.fov ?? 30, frame: 'all', anim: 0, animTime: 0,
    ...JSON.parse(JSON.stringify(BUS_LIGHT)), reflect: false, contact: false, opacity: o.opacity,
    fx: { glow: { on: true, color: '$glow', blur: 36, opacity: o.glow ?? 0.32 } },
  }].filter(Boolean);
}

// Pose de base naturelle : bras légèrement écartés du corps, coudes à peine pliés, mains détendues (rien ne traverse le corps).
const BASE_POSE = side => ({ on: true, armL: { out: 17, fwd: 7, elbow: 24, roll: 14 }, armR: { out: 17, fwd: 7, elbow: 24, roll: 14 }, handL: { curl: 22, thumb: 12 }, handR: { curl: 22, thumb: 12 }, torso: { twist: side * 3 }, head: { tilt: side * 1.5 } });
export const baseDefaultPose = BASE_POSE;
// Pose « automatique » : au rendu, c'est la pose de l'agent (ou la pose par défaut) réglée dans le Studio de poses (posereg.js › resolvePose).
// Dès que l'utilisateur règle la pose à la main, elle est figée (auto disparaît).
export const DEFAULT_POSE = side => ({ on: true, auto: true, side });

// Scène 3D commune : positions, sol, caméra et lumière par défaut pour n joueurs.
export const sceneActors = n => {
  const mid = (n - 1) / 2, sp = 0.3 + (5 - Math.min(5, n)) * 0.06;
  return Array.from({ length: n }, (_, i) => {
    const d = i - mid;
    return { model: '@a' + (i + 1), x: d * sp, z: 0.32 - Math.abs(d) * 0.2, rotY: -d * 9, scale: 1, pose: DEFAULT_POSE(-Math.sign(d)) };
  });
};
// Demi-largeur occupée par n personnages : sert à garder la même taille de personnages quel que soit leur nombre.
export const sceneHalfWidth = n => ((n - 1) / 2) * (0.3 + (5 - Math.min(5, n)) * 0.06) + 0.32;
// Éclairage « nuit noire » : lumière principale blanche et dure venant de côté, contre-jour bleu intense, très peu d'ambiance.
const NIGHT_LIGHT = { key: { color: '#eef2ff', intensity: 1.9, angle: -55 }, rim: { color: '$glow', intensity: 7, angle: 165 }, fill: { color: '#c9d4ff', intensity: 0.15 }, ambient: { color: '#8ea3e8', intensity: 0.28 }, envLight: 0.25, exposure: 1.05 };
export const sceneDefaults = n => ({
  actors: sceneActors(n),
  floor: { on: true, shape: 'platform', color: '$bg2', opacity: 0.7, reflect: 0.55, blur: 0.45, glow: 0.35, shadow: 0.55, rot: 0, tilt: 0, size: 7 },
  camPitch: 5, zoom3d: 1, target: 0.5, fov: 26, offsetX: 0, frame: 'all',
  ...NIGHT_LIGHT,
});

// Réglages 3D par défaut : contre-jour fort, personnages sombres et contrastés (rendu « affiche pro »).
export const CAR_FRONT = 270; // rotation où la voiture fait face à la caméra
function agentImage(ctx, field, box, o = {}) {
  if (o.fx?.glow) o = { ...o, fx: { ...o.fx, glow: { ...o.fx.glow, on: false } } }; // halo autour des personnages : coupé par défaut
  if (ctx.use3d) {
    const car = ctx.game === 'rl';
    // Le fondu pixel découpe les jambes des modèles 3D : on le remplace par un fondu doux vers le bas.
    let fx = o.fx ? JSON.parse(JSON.stringify(o.fx)) : undefined;
    if (fx && fx.smear) { delete fx.smear; delete fx.smearCut; if (!car) fx.fade = { on: true, dir: 'bottom', amount: 0.25 }; }
    if (fx && fx.glow) fx.glow = { ...fx.glow, opacity: Math.min(fx.glow.opacity ?? 0.5, 0.4) };
    const light = car
      ? { key: { color: '#eef2ff', intensity: 1.7, angle: -45 }, rim: { color: '$glow', intensity: 6.5, angle: 160 }, fill: { color: '#c9d4ff', intensity: 0.2 }, ambient: { color: '#8ea3e8', intensity: 0.35 }, envLight: 0.9, exposure: 1.05, livery: 'auto', lights: 'on' }   // « auto » : la livrée par défaut de la voiture, quelle qu'elle soit
      : JSON.parse(JSON.stringify(NIGHT_LIGHT));
    return {
      type: 'model', name: (o.name || 'Render').replace('Render', 'Modèle 3D'), model: '@' + field, ...box, rot: 0,
      rotY: o.rotY ?? (car ? CAR_FRONT + 35 : 8), camPitch: car ? 9 : -3, zoom3d: 1, target: car ? 0.5 : 0.52, fov: car ? 30 : 26, anim: 0, animTime: 0,
      ...light, ...(car ? {} : { pose: DEFAULT_POSE(0) }), reflect: !!o.reflect, contact: true, opacity: o.opacity, fx,
    };
  }
  return image({ name: o.name || 'Render', asset: '@' + field, ph: 'agent', phField: field, ...box, ...o });
}

function playerPills(ctx, y, o = {}) {
  const { W, u } = ctx, n = ctx.nPlayers;
  const gap = 22 * u, total = Math.min(W * 0.82, n * 200 * u);
  const pw = (total - gap * (n - 1)) / n, ph = 78 * u;
  const L = [];
  for (let i = 0; i < n; i++) {
    const x = W / 2 - total / 2 + i * (pw + gap);
    L.push(shape({ name: `Cadre joueur ${i + 1}`, shape: 'rect', radius: 10, fill: '$panel', stroke: '$line', strokeWidth: 2, x, y, w: pw, h: ph }));
    L.push(text({ name: `Joueur ${i + 1}`, tpl: `{p${i + 1}}`, upper: true, size: 27 * u, weight: 700, spacing: 0.06, x: x + 14 * u, y: y + ph / 2 - 15 * u, w: pw - 28 * u, fontRole: 'body' }));
  }
  if (o.coach !== false) {
    const cw = Math.max(320 * u, W * 0.28), cy = y + ph + 36 * u;
    L.push(shape({ name: 'Cadre coach', shape: 'rect', radius: 10, fill: '$panel', stroke: '$line', strokeWidth: 2, x: W / 2 - cw / 2, y: cy, w: cw, h: ph }));
    L.push(text({ name: 'Coach', tpl: 'COACH — {coach}', upper: true, size: 25 * u, weight: 600, spacing: 0.12, color: '$accent', x: W / 2 - cw / 2 + 16 * u, y: cy + ph / 2 - 14 * u, w: cw - 32 * u, fontRole: 'body' }));
  }
  return L;
}

function playerRow(ctx, base0, o = {}) {
  let base = base0;
  const { W, H, u } = ctx, n = ctx.nPlayers;
  // Valorant en 3D : un seul calque « Scène 3D » (sol, ombres et reflets communs)
  if (ctx.use3d && ctx.game !== 'rl') { const sc = o.scene || {}; return [{ type: 'model', name: 'Scène 3D', model: '@a1', ...sceneDefaults(n), zoom3d: (sc.zoom || 1.2) * sceneHalfWidth(n) / sceneHalfWidth(5), x: 0, y: sc.y ?? H * 0.19, w: W, h: sc.h ?? (base0 - H * 0.19 + H * 0.09), rot: 0, ...(sc.camPitch !== undefined ? { camPitch: sc.camPitch } : {}), ...(sc.target !== undefined ? { target: sc.target } : {}), ...(sc.fov !== undefined ? { fov: sc.fov } : {}), ...(sc.spread !== undefined ? { spread: sc.spread } : {}), ...(sc.floor ? { floor: { ...sceneDefaults(n).floor, ...sc.floor } } : {}), fx: { fade: { on: true, dir: 'bottom', amount: 0.14 } } }]; } // fondu en bas : le sol 3D ne s'arrête pas net
  const big = Math.min(H, W * 1.25) * (o.h || 0.44);
  const spread = (o.spread || 0.168) * (n === 3 ? 1.45 : 1);
  const order = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2) || a - b);
  const mid = (n - 1) / 2;
  const car = ctx.game === 'rl';
  return order.map(i => {
    const h = car ? Math.min(H, W * 1.25) * (i === mid ? 0.3 : 0.24) : big * (i === mid ? 1 : 0.9);
    const w = car ? W * (i === mid ? 0.56 : 0.44) : h * 0.85;
    const cx = car ? W / 2 + (i - mid) * W * 0.3 : W / 2 + (i - mid) * W * spread;
    if (car) base = base0 + (i === mid ? 0 : -H * 0.05);
    return agentImage(ctx, `a${i + 1}`, { x: cx - w / 2, y: base - h, w, h }, {
      name: `Render joueur ${i + 1}`, reflect: true, rotY: car ? CAR_FRONT + (i < mid ? 42 : i > mid ? -42 : 28) : (i < mid ? 14 : i > mid ? -14 : 0), fx: { glow: { on: true, color: '$glow', blur: 34, opacity: 0.55 }, fade: { on: true, dir: 'bottom', amount: 0.22 } },
    });
  });
}

// ================================================================= MODÈLES
function roster(ctx) {
  const { W, H, u } = ctx;
  return [
    ...base(ctx, { glowY: 0.42, glow: 0.4 }),
    effect({ name: 'Faisceau', effect: 'beam', color: '$glow', amount: 0.7, themed: true, x: W * 0.05, y: 0, w: W * 0.9, h: H * 0.8 }),
    effect({ name: 'Grande étoile', effect: 'bigstar', color: '$glow', amount: ctx.use3d ? 0.3 : 0.5, themed: true, x: W * 0.2, y: H * 0.17, w: W * 0.6, h: H * 0.52 }),
    effect({ name: 'Traînées', effect: 'streaks', color: '$glow', amount: 0.2, themed: true, seed: 11, x: 0, y: H * 0.52, w: W, h: H * 0.32 }),
    ...battleBus(ctx, { x: W * 0.55, y: H * 0.065, w: W * 0.4, h: H * 0.28 }, { dir: -1, rot: 6, camPitch: -8 }),
    ...stage(ctx, H * 0.8, { noSmoke: ctx.game === 'rl' }),
    text({ name: 'Structure', tpl: '{org}', upper: true, align: 'left', size: 40 * u, weight: 700, spacing: 0.04, x: W * 0.12, y: H * 0.105, w: W * 0.6 }),
    shape({ name: 'Flèches', shape: 'arrows', fill: '$accent', count: 2, x: W * 0.12, y: H * 0.152, w: 40 * u, h: 18 * u }),
    shape({ name: 'Trait', shape: 'line', stroke: '$text', strokeWidth: 1.6, x: W * 0.12 + 56 * u, y: H * 0.152 + 7 * u, w: W * 0.12, h: 4 * u }),
    text({ name: 'Compétition', tpl: '{event} · {stage}', upper: true, align: 'left', size: 22 * u, weight: 600, spacing: 0.12, x: W * 0.12 + 76 * u + W * 0.12, y: H * 0.149, w: W * 0.88 - (W * 0.12 + 76 * u + W * 0.12), fontRole: 'body' }),
    scriptT({ name: 'Titre manuscrit', variant: 'script', tpl: '{rosW1}', x: W * 0.08, y: H * 0.18, w: W * 0.84, size: 190 * u, fx: glowFx('$white', 18, 0.45) }),
    text({ name: 'Titre gras', variant: 'script', tpl: '{rosW2}', upper: true, x: W * 0.08, y: H * 0.335, w: W * 0.84, size: 150 * u, fx: glowFx('$glow', 30, 0.6) }),
    text({ name: 'Titre', variant: 'plain', tpl: '{rosPlain}', upper: true, x: W * 0.08, y: H * 0.2, w: W * 0.84, size: 230 * u, fx: glowFx('$glow', 36, 0.7) }),
    text({ name: 'Titre (écho)', variant: 'plain', tpl: '{rosPlain}', upper: true, x: W * 0.08, y: H * 0.2 + 200 * u, w: W * 0.84, size: 230 * u, style: 'outline', strokeWidth: 1.4, strokeColor: '$text', opacity: 0.55 }),
    ...playerRow(ctx, H * 0.83, { h: ctx.use3d ? 0.5 : 0.44, scene: { camPitch: -8, zoom: 1.12, target: 0.45, fov: 61, spread: 1.25, y: H * 0.26, h: H * 0.74, floor: { shape: 'disc', opacity: 0.84, blur: 0.53, reflect: 0.72, glow: 0.25, shadow: 0.94 } } }),
    frontSmoke(ctx, H * 0.72, 0.25),
    shape({ name: 'Dégradé bas', shape: 'rect', x: 0, y: H * 0.865, w: W, h: H * 0.135, grad: { on: true, angle: 90, from: 'rgba(0,0,0,0)', to: '$bg' } }),
    ...Array.from({ length: ctx.nPlayers }, (_, i) => {
      const n = ctx.nPlayers, cell = W * 0.84 / n, cx = W * 0.08 + cell * (i + 0.5);
      return [
        text({ name: `Joueur ${i + 1}`, tpl: `{p${i + 1}}`, upper: true, size: 30 * u, weight: 700, spacing: 0.04, x: cx - cell / 2 + 6 * u, y: H * 0.835, w: cell - 12 * u, fontRole: 'body' }),
        text({ name: `Rôle ${i + 1}`, tpl: `{r${i + 1}}`, upper: true, size: 17 * u, weight: 500, spacing: 0.16, color: '$accent', x: cx - cell / 2 + 6 * u, y: H * 0.866, w: cell - 12 * u, fontRole: 'body' }),
      ];
    }).flat(),
    ...frame(ctx, { tl: gameName(ctx), tr: '{event}', bl: '{org}', br: 'ROSTER' }),
    ...finish(ctx),
  ];
}

function resultat(ctx) {
  const { W, H, u, T } = ctx;
  const win = T.resMode !== 'loss';
  const sfx = win ? 'W' : 'L';
  return [
    ...base(ctx, { glowY: 0.45, glow: 0.5 }),
    effect({ name: 'Barres lumineuses', effect: 'bars', color: '$glow', amount: 0.35, themed: true, seed: win ? 8 : 12, x: 0, y: 0, w: W, h: H * 0.8 }),
    ...battleBus(ctx, { x: W * 0.03, y: H * 0.1, w: W * 0.26, h: H * 0.18 }, { dir: 1, rot: -6, opacity: 0.9, glow: 0.25, trailLen: 0.9, clouds: 0.2 }),
    text({ name: 'Compétition', tpl: '{event} — {stage}', upper: true, size: 24 * u, weight: 500, spacing: 0.24, color: '$muted', x: W * 0.08, y: H * 0.115, w: W * 0.84, fontRole: 'body' }),
    ...title2(ctx, W / 2, H * 0.245, { w1: `{resW1${sfx}}`, w2: `{resW2${sfx}}`, plain: `{resPlain${sfx}}`, scale: 0.7 }),
    text({ name: 'Format', tpl: '{bo}', upper: true, size: 22 * u, weight: 500, spacing: 0.2, color: '$muted', x: W * 0.2, y: H * 0.345, w: W * 0.6, fontRole: 'body' }),
    text({ name: 'Notre score', tpl: '{s1}', size: 300 * u, weight: 700, x: W * 0.12, y: H * 0.39, w: W * 0.3, fx: glowFx('$glow', 40, 0.7) }),
    text({ name: 'Score adverse', tpl: '{s2}', size: 300 * u, weight: 700, color: win ? '$muted' : '$text', x: W * 0.58, y: H * 0.39, w: W * 0.3, fx: glowFx('$glow', 40, win ? 0.25 : 0.7) }),
    shape({ name: 'Séparateur score', shape: 'line', stroke: '$line', strokeWidth: 2, x: W / 2 - 60 * u, y: H * 0.5, w: 120 * u, h: 4 * u, rot: 90 }),
    text({ name: 'Équipes', x: W * 0.08, y: H * 0.62, w: W * 0.84, size: 36 * u, gap: 0.45, upper: true, fontRole: 'body',
      runs: [{ tpl: '{org}', color: '$accent', weight: 700 }, { text: 'vs', color: '$muted', weight: 500, scale: 0.7, upper: false }, { tpl: '{adv}', color: '$text', weight: 700 }] }),
    shape({ name: 'Pastille MVP', shape: 'rect', radius: 22, fill: '$accent', x: W / 2 - 60 * u, y: H * 0.7, w: 120 * u, h: 44 * u }),
    text({ name: 'Libellé MVP', text: 'MVP', size: 24 * u, weight: 700, spacing: 0.18, color: '$bg', x: W / 2 - 60 * u, y: H * 0.7 + 10 * u, w: 120 * u, fontRole: 'body' }),
    text({ name: 'MVP', tpl: '{mvp}', upper: true, size: 76 * u, weight: 700, x: W * 0.1, y: H * 0.745, w: W * 0.8, fx: glowFx('$glow', 24, 0.5) }),
    text({ name: 'Stats MVP', tpl: '{mvpStat}', upper: true, size: 24 * u, weight: 500, spacing: 0.14, color: '$muted', x: W * 0.1, y: H * 0.81, w: W * 0.8, fontRole: 'body' }),
    ...frame(ctx, { tl: gameName(ctx), tr: '{event}', bl: '{org}', br: win ? 'VICTOIRE' : 'RÉSULTAT' }),
    ...finish(ctx),
  ];
}

function gameday(ctx) {
  const { W, H, u } = ctx;
  return [
    ...base(ctx, { glowY: 0.35, glow: 0.7, bottomGlow: false }),
    effect({ name: 'Grande étoile', effect: 'bigstar', color: '$glow', amount: 0.4, themed: true, x: W * 0.38, y: H * 0.06, w: W * 0.56, h: H * 0.46 }),
    shape({ name: 'Chevrons', shape: 'chevrons', stroke: '$text', strokeWidth: 2.5, count: 3, x: W * 0.62, y: H * 0.33, w: 170 * u, h: 86 * u, opacity: 0.4 }),
    ...battleBus(ctx, { x: W * 0.02, y: H * 0.06, w: W * 0.46, h: H * 0.32 }, { dir: 1, rot: -7, camPitch: -6 }),
    agentImage(ctx, 'featAgent', { x: 0, y: H * 0.04, w: W, h: H * 0.8 }, { name: 'Render principal', fx: { smear: 0.55, smearCut: 0.78, glow: { on: true, color: '$glow', blur: 40, opacity: 0.5 } } }),
    shape({ name: 'Dégradé bas', shape: 'rect', x: 0, y: H * 0.48, w: W, h: H * 0.52, grad: { on: true, angle: 90, from: 'rgba(0,0,0,0)', to: '$bg' } }),
    text({ name: 'Texte vertical', tpl: '{gdSide}', upper: true, style: 'outline', strokeColor: '$text', strokeWidth: 1.4, opacity: 0.3, size: 150 * u, x: W * 0.91 - H * 0.36, y: H * 0.42 - 75 * u, w: H * 0.72, rot: 90 }), // centré à 91 % de la largeur : la hauteur des lettres (tournées) reste dans l'affiche
    text({ name: 'Infos', tpl: '{date} · {hour}', upper: true, align: 'left', size: 20 * u, weight: 500, spacing: 0.14, color: '$muted', x: W * 0.07, y: H * 0.565, w: W * 0.5, fontRole: 'body' }),
    text({ name: 'Affiche', tpl: '{org} vs {adv}', upper: true, align: 'left', size: 20 * u, weight: 600, spacing: 0.14, color: '$accent', x: W * 0.07, y: H * 0.59, w: W * 0.6, fontRole: 'body' }),
    scriptT({ name: 'Titre manuscrit', variant: 'script', tpl: '{gdW1}', align: 'left', x: W * 0.06, y: H * 0.635, w: W * 0.66, size: 190 * u, fx: glowFx('$white', 18, 0.45) }),
    text({ name: 'Titre gras', variant: 'script', tpl: '{gdW2}', upper: true, align: 'left', x: W * 0.07, y: H * 0.8, w: W * 0.66, size: 180 * u }),
    text({ name: 'Titre ligne 1', variant: 'plain', tpl: '{gdPlain1}', upper: true, align: 'left', x: W * 0.07, y: H * 0.68, w: W * 0.64, size: 190 * u }),
    text({ name: 'Titre ligne 2', variant: 'plain', tpl: '{gdPlain2}', upper: true, align: 'left', weight: 300, x: W * 0.07, y: H * 0.8, w: W * 0.64, size: 190 * u }),
    emblemAt(W * 0.83, H * 0.755, 60 * u, { glow: false }),
    text({ name: 'VS', text: 'VS', size: 20 * u, weight: 500, spacing: 0.3, color: '$muted', x: W * 0.83 - 50 * u, y: H * 0.81, w: 100 * u, fontRole: 'body' }),
    image({ name: 'Logo adverse', asset: 'u:logoAdv', ph: 'logo', fit: 'contain', anchor: 'center', x: W * 0.83 - 34 * u, y: H * 0.845, w: 68 * u, h: 68 * u }),
    ...frame(ctx, { tl: gameName(ctx), tr: '{event}', bc: false }),
    ...finish(ctx),
  ];
}

function annonce(ctx) {
  const { W, H, u } = ctx;
  return [
    ...base(ctx, { glowY: 0.4, glow: 0.7 }),
    effect({ name: 'Constellation', effect: 'constellation', color: '$white', amount: 0.5, seed: 3, x: 0, y: 0, w: W, h: H * 0.7 }),
    text({ name: 'Texte vertical', tpl: '{anSide}', upper: true, style: 'outline', strokeColor: '$text', strokeWidth: 1.4, opacity: 0.22, size: 170 * u, x: W * 0.9 - H * 0.38, y: H * 0.42 - 85 * u, w: H * 0.76, rot: 90 }),
    emblemAt(W / 2, H * 0.08, 46 * u, { glow: false }),
    ...battleBus(ctx, { x: W * 0.25, y: H * 0.035, w: W * 0.22, h: H * 0.15 }, { dir: 1, rot: -6, trailLen: 0.7 }),
    agentImage(ctx, 'anAgent1', { x: W * 0.002, y: H * 0.12, w: W * 0.57, h: H * 0.68 }, { name: 'Render 1', fx: { smear: 0.5, smearCut: 0.8, glow: { on: true, color: '$glow', blur: 36, opacity: 0.5 } } }),
    agentImage(ctx, 'anAgent2', { x: W * 0.43, y: H * 0.12, w: W * 0.57, h: H * 0.68 }, { name: 'Render 2', fx: { smear: 0.5, smearCut: 0.8, glow: { on: true, color: '$glow', blur: 36, opacity: 0.5 } } }),
    effect({ name: 'Traînées', effect: 'streaks', color: '$glow', amount: 0.2, themed: true, seed: 14, x: 0, y: H * 0.25, w: W, h: H * 0.4 }),
    shape({ name: 'Flèches', shape: 'arrows', fill: '$accent', count: 3, x: W * 0.1, y: H * 0.728, w: 60 * u, h: 20 * u, variant: 'plain' }),
    text({ name: 'Mot d\'annonce', variant: 'plain', tpl: '{anW1}', upper: true, italic: true, weight: 300, fontRole: 'italic', font: 'Montserrat', align: 'left', size: 96 * u, x: W * 0.1 + 80 * u, y: H * 0.695, w: W * 0.75 }),
    scriptT({ name: 'Mot manuscrit', variant: 'script', tpl: '{anW1}', align: 'left', x: W * 0.09, y: H * 0.645, w: W * 0.82, size: 170 * u, fx: glowFx('$white', 18, 0.45) }),
    text({ name: 'Noms', tpl: '{anNames}', upper: true, align: 'left', size: 92 * u, weight: 700, x: W * 0.1, y: H * 0.8, w: W * 0.8, fx: glowFx('$glow', 24, 0.6) }),
    ...frame(ctx, { tl: gameName(ctx), tr: '{event}', bl: '{org}', br: 'ANNONCE' }),
    ...finish(ctx),
  ];
}

function tournoi(ctx) {
  const { W, H, u } = ctx;
  const prizeY = 0.6 + Math.max(0, Math.min(4, ctx.counts.info)) * 0.058 + 0.024;
  const x0 = W * 0.09;
  return [
    ...base(ctx, { glowY: 0.5, glow: 0.6 }),
    effect({ name: 'Grille', effect: 'grid', color: '$glow', amount: 0.7, themed: true, horizon: 0.0, x: 0, y: H * 0.6, w: W, h: H * 0.4 }),
    ...battleBus(ctx, { x: W * 0.6, y: H * 0.07, w: W * 0.36, h: H * 0.24 }, { dir: -1, rot: 6 }),
    agentImage(ctx, 'tAgent', { x: W * 0.4, y: H * 0.24, w: W * 0.62, h: H * 0.64 }, { name: 'Render', fx: { glow: { on: true, color: '$glow', blur: 40, opacity: 0.6 }, fade: { on: true, dir: 'bottom', amount: 0.25 } } }),
    text({ name: 'Titre', tpl: '{tTitle}', upper: true, italic: true, font: 'Barlow Condensed', fontRole: 'condensed', weight: 900, align: 'left', size: 160 * u, color: '$accent', x: x0, y: H * 0.1, w: W * 0.82, fx: glowFx('$accent', 30, 0.5) }),
    text({ name: 'Sous-titre', tpl: '{tGame}', upper: true, font: 'Barlow Condensed', fontRole: 'condensed', weight: 700, align: 'left', size: 50 * u, x: x0, y: H * 0.225, w: W * 0.82 }),
    text({ name: 'Jour', tpl: '{tDay}', font: 'Barlow Condensed', fontRole: 'condensed', weight: 900, align: 'left', size: 250 * u, x: x0, y: H * 0.3, w: W * 0.4 }),
    text({ name: 'Mois', tpl: '{tMonth}', upper: true, font: 'Barlow Condensed', fontRole: 'condensed', weight: 800, align: 'left', size: 60 * u, x: x0, y: H * 0.47, w: W * 0.4 }),
    text({ name: 'Année et heure', tpl: '{tYear} · {tHour}', upper: true, align: 'left', size: 32 * u, weight: 600, color: '$accent', x: x0, y: H * 0.522, w: W * 0.4, fontRole: 'body' }),
    ...Array.from({ length: Math.max(0, Math.min(4, ctx.counts.info)) }, (_, k) => k + 1).map((i) => {
      const y = H * (0.6 + (i - 1) * 0.058);
      return [
        shape({ name: `Cadre info ${i}`, shape: 'rect', radius: 10, fill: '$panel', stroke: '$line', strokeWidth: 2, x: x0, y, w: W * 0.42, h: 56 * u }),
        shape({ name: `Étoile info ${i}`, shape: 'star', fill: '$accent', x: x0 + 20 * u, y: y + 18 * u, w: 16 * u, h: 20 * u }),
        text({ name: `Info ${i}`, tpl: `{tInfo${i}}`, align: 'left', size: 24 * u, weight: 600, x: x0 + 50 * u, y: y + 15 * u, w: W * 0.42 - 66 * u, fontRole: 'body' }),
      ];
    }).flat(),
    shape({ name: 'Bloc cashprize', shape: 'rect', radius: 14, fill: '$accent', x: x0, y: H * prizeY, w: W * 0.36, h: 130 * u, fx: glowFx('$accent', 30, 0.35) }),
    text({ name: 'Cashprize', tpl: '{tPrize}', font: 'Barlow Condensed', fontRole: 'condensed', weight: 900, size: 84 * u, color: '$bg', x: x0 + 10 * u, y: H * prizeY + 12 * u, w: W * 0.36 - 20 * u }),
    text({ name: 'Libellé cashprize', tpl: '{tPrizeLbl}', upper: true, size: 20 * u, weight: 700, spacing: 0.1, color: '$bg', x: x0 + 10 * u, y: H * prizeY + 92 * u, w: W * 0.36 - 20 * u, fontRole: 'body' }),
    ...frame(ctx, { tl: gameName(ctx), tr: '{org}', bl: '{org}', br: 'TOURNOI' }),
    ...finish(ctx),
  ];
}

function planning(ctx) {
  const { W, H, u, T } = ctx;
  const rows = Array.from({ length: Math.max(1, Math.min(6, ctx.counts.planning)) }, (_, i) => i + 1);
  const gap = 16 * u, rh = Math.min(150 * u, (H * 0.5 - gap * (rows.length - 1)) / rows.length);
  const top = H * 0.395 + Math.max(0, H * 0.5 - (rows.length * rh + gap * (rows.length - 1))) / 2; // moins de lignes : elles grandissent et le bloc se recentre
  return [
    ...base(ctx, { glowY: 0.18, glow: 0.5 }),
    ...battleBus(ctx, { x: W * 0.7, y: H * 0.045, w: W * 0.26, h: H * 0.18 }, { dir: -1, rot: 6, opacity: 0.9, trailLen: 1.6 }),
    emblemAt(W / 2, H * 0.12, 90 * u),
    ...title2(ctx, W / 2, H * 0.25, { w1: '{plW1}', w2: '{plW2}', plain: '{plPlain}', scale: 0.7 }),
    text({ name: 'Semaine', tpl: '{plWeek}', upper: true, size: 24 * u, weight: 500, spacing: 0.24, color: '$muted', x: W * 0.1, y: H * 0.352, w: W * 0.8, fontRole: 'body' }),
    ...rows.map((i, k) => {
      const y = top + k * (rh + gap), x = W * 0.09, w = W * 0.82;
      return [
        shape({ name: `Ligne ${i}`, shape: 'rect', radius: 12, fill: '$panel', stroke: '$line', strokeWidth: 2, x, y, w, h: rh }),
        text({ name: `Jour ${i}`, tpl: `{pl${i}d}`, upper: true, align: 'left', size: 34 * u, weight: 700, x: x + 30 * u, y: y + rh / 2 - 34 * u, w: w * 0.3 }),
        text({ name: `Heure ${i}`, tpl: `{pl${i}h}`, upper: true, align: 'left', size: 24 * u, weight: 600, spacing: 0.1, color: '$accent', x: x + 30 * u, y: y + rh / 2 + 6 * u, w: w * 0.3, fontRole: 'body' }),
        text({ name: `Programme ${i}`, tpl: `{pl${i}t}`, align: 'left', size: 30 * u, weight: 600, x: x + w * 0.32, y: y + rh / 2 - 16 * u, w: w * 0.46, fontRole: 'body' }),
        shape({ name: `Étiquette ${i}`, shape: 'rect', radius: 18, stroke: '$accent', strokeWidth: 2, x: x + w - 160 * u, y: y + rh / 2 - 20 * u, w: 132 * u, h: 40 * u }),
        text({ name: `Type ${i}`, tpl: `{pl${i}g}`, upper: true, size: 18 * u, weight: 700, spacing: 0.16, color: '$accent', x: x + w - 160 * u, y: y + rh / 2 - 10 * u, w: 132 * u, fontRole: 'body' }),
      ];
    }).flat(),
    ...frame(ctx, { tl: gameName(ctx), tr: '{plWeek}', bl: '{org}', br: 'PLANNING' }),
    ...finish(ctx),
  ];
}

function recrutement(ctx) {
  const { W, H, u } = ctx;
  const nRec = Math.max(1, Math.min(6, ctx.counts.rec)), recStep = Math.min(0.07, 0.26 / nRec), ctaY = Math.min(0.81, 0.535 + nRec * recStep + 0.035);
  return [
    ...base(ctx, { glowY: 0.2, glow: 0.6 }),
    ...battleBus(ctx, { x: W * 0.04, y: H * 0.05, w: W * 0.3, h: H * 0.21 }, { dir: 1, rot: -6, opacity: 0.9, trailLen: 0.9 }),
    emblemAt(W / 2, H * 0.16, H * 0.15),
    ...title2(ctx, W / 2, H * 0.36, { w1: '{recW1}', w2: '{recW2}', plain: '{recPlain}', scale: 0.85 }),
    text({ name: 'Sous-titre', tpl: '{recSub}', upper: true, size: 25 * u, weight: 500, spacing: 0.18, color: '$muted', x: W * 0.08, y: H * 0.475, w: W * 0.84, fontRole: 'body' }),
    ...Array.from({ length: Math.max(1, Math.min(6, ctx.counts.rec)) }, (_, k) => k + 1).map((i) => {
      const y = H * (0.535 + (i - 1) * recStep);
      return [
        shape({ name: `Cadre poste ${i}`, shape: 'rect', radius: 12, fill: '$panel', stroke: '$line', strokeWidth: 2, x: W * 0.12, y, w: W * 0.76, h: Math.min(74 * u, recStep * H - 8 * u) }),
        shape({ name: `Étoile poste ${i}`, shape: 'star', fill: '$accent', x: W * 0.12 + 28 * u, y: y + 25 * u, w: 20 * u, h: 24 * u }),
        text({ name: `Poste ${i}`, tpl: `{rec${i}}`, align: 'left', size: 28 * u, weight: 600, x: W * 0.12 + 70 * u, y: y + 22 * u, w: W * 0.76 - 96 * u, fontRole: 'body' }),
      ];
    }).flat(),
    shape({ name: 'Bouton candidature', shape: 'rect', radius: 40, fill: '$accent', x: W * 0.2, y: H * ctaY, w: W * 0.6, h: 80 * u, fx: glowFx('$accent', 30, 0.35) }),
    text({ name: 'Candidature', tpl: '{recCta}', upper: true, size: 26 * u, weight: 700, spacing: 0.06, color: '$bg', x: W * 0.22, y: H * ctaY + 24 * u, w: W * 0.56, fontRole: 'body' }),
    text({ name: 'Note', tpl: '{recNote}', size: 20 * u, weight: 500, color: '$muted', x: W * 0.1, y: H * ctaY + 100 * u, w: W * 0.8, fontRole: 'body' }),
    ...frame(ctx, { tl: gameName(ctx), tr: 'RECRUTEMENT', bl: '{org}', br: 'LFP' }),
    ...finish(ctx),
  ];
}

function carte(ctx) {
  const { W, H, u } = ctx;
  return [
    ...base(ctx, { glowY: 0.38, glow: 0.8 }),
    effect({ name: 'Grande étoile', effect: 'bigstar', color: '$glow', amount: 0.38, themed: true, x: W * 0.3, y: H * 0.08, w: W * 0.62, h: H * 0.56 }),
    ...battleBus(ctx, { x: W * 0.03, y: H * 0.2, w: W * 0.4, h: H * 0.27 }, { dir: 1, rot: -6, opacity: 0.9 }),
    agentImage(ctx, 'cardAgent', { x: W * 0.18, y: H * 0.08, w: W * 0.8, h: H * 0.66 }, { name: 'Render joueur', fx: { glow: { on: true, color: '$glow', blur: 40, opacity: 0.55 }, fade: { on: true, dir: 'bottom', amount: 0.3 } } }),
    emblemAt(W * 0.135, H * 0.15, 54 * u, { glow: false }),
    text({ name: 'Étiquette', tpl: '{cardTag}', upper: true, align: 'left', size: 22 * u, weight: 600, spacing: 0.3, color: '$accent', x: W * 0.09, y: H * 0.52, w: W * 0.5, fontRole: 'body' }),
    text({ name: 'Pseudo', tpl: '{cardName}', upper: true, align: 'left', size: 170 * u, weight: 700, x: W * 0.08, y: H * 0.545, w: W * 0.84, fx: glowFx('$glow', 30, 0.55) }),
    text({ name: 'Rôle', tpl: '{cardRole}', upper: true, align: 'left', size: 28 * u, weight: 500, spacing: 0.2, color: '$muted', x: W * 0.09, y: H * 0.69, w: W * 0.8, fontRole: 'body' }),
    ...Array.from({ length: Math.max(1, Math.min(6, ctx.counts.stats)) }, (_, k) => k + 1).map((i, _k, arr) => {
      const nS = arr.length, gap = 16 * u, cw = (W * 0.82 - gap * (nS - 1)) / nS, x = W * 0.09 + (i - 1) * (cw + gap), y = H * 0.75;
      return [
        shape({ name: `Cadre stat ${i}`, shape: 'rect', radius: 12, fill: '$panel', stroke: '$line', strokeWidth: 2, x, y, w: cw, h: 150 * u }),
        text({ name: `Libellé stat ${i}`, tpl: `{st${i}l}`, upper: true, size: 18 * u, weight: 600, spacing: 0.2, color: '$muted', x: x + 10 * u, y: y + 26 * u, w: cw - 20 * u, fontRole: 'body' }),
        text({ name: `Valeur stat ${i}`, tpl: `{st${i}v}`, size: 50 * u, weight: 700, x: x + 10 * u, y: y + 64 * u, w: cw - 20 * u }),
      ];
    }).flat(),
    ...frame(ctx, { tl: gameName(ctx), tr: '{org}', bc: false }),
    ...finish(ctx),
  ];
}

function live(ctx) {
  const { W, H, u } = ctx;
  return [
    ...base(ctx, { glowY: 0.45, glow: 0.7 }),
    ...battleBus(ctx, { x: W * 0.6, y: H * 0.075, w: W * 0.34, h: H * 0.23 }, { dir: -1, rot: 6 }),
    agentImage(ctx, 'liveAgent', { x: W * 0.36, y: H * 0.2, w: W * 0.7, h: H * 0.62 }, { name: 'Render', opacity: 0.9, fx: { smear: 0.4, smearCut: 0.82, glow: { on: true, color: '$glow', blur: 36, opacity: 0.5 } } }),
    shape({ name: 'Point live', shape: 'ellipse', fill: '#FF3B4E', x: W * 0.09, y: H * 0.16, w: 30 * u, h: 30 * u, fx: glowFx('#FF3B4E', 24, 0.9) }),
    text({ name: 'Statut', text: 'EN DIRECT', align: 'left', size: 26 * u, weight: 700, spacing: 0.28, x: W * 0.09 + 48 * u, y: H * 0.157, w: W * 0.5, fontRole: 'body' }),
    ...title2(ctx, W * 0.08, H * 0.36, { w1: '{liveW1}', w2: '{liveW2}', plain: '{livePlain}', align: 'left', w: W * 0.84 }),
    text({ name: 'Titre du stream', tpl: '{liveTitle}', align: 'left', size: 40 * u, weight: 600, x: W * 0.09, y: H * 0.56, w: W * 0.6, lineHeight: 1.15, fontRole: 'body' }),
    shape({ name: 'Bouton Twitch', shape: 'rect', radius: 40, fill: '$panel', stroke: '$accent', strokeWidth: 2.5, x: W * 0.09, y: H * 0.8, w: W * 0.62, h: 84 * u, fx: glowFx('$accent', 24, 0.4) }),
    text({ name: 'Lien', tpl: '{liveUrl}', upper: true, size: 28 * u, weight: 700, spacing: 0.08, color: '$accent', x: W * 0.09 + 20 * u, y: H * 0.8 + 26 * u, w: W * 0.62 - 40 * u, fontRole: 'body' }),
    ...frame(ctx, { tl: gameName(ctx), tr: '{org}', bl: '{org}', br: 'LIVE' }),
    ...finish(ctx),
  ];
}

// ================================================================= MODÈLES FORTNITE
// Drop : le Battle Bus traverse tout le haut de l'affiche, le skin du joueur à droite, le titre et le point de chute à gauche.
function drop(ctx) {
  const { W, H, u } = ctx;
  return [
    ...base(ctx, { glowY: 0.22, glow: 0.75, bottomGlow: false }),
    effect({ name: 'Constellation', effect: 'constellation', color: '$white', amount: 0.35, seed: 6, x: 0, y: 0, w: W, h: H * 0.55 }),
    text({ name: 'Texte vertical', tpl: '{dropSide}', upper: true, style: 'outline', strokeColor: '$text', strokeWidth: 1.4, opacity: 0.22, size: 130 * u, x: W * 0.93 - H * 0.36, y: H * 0.56 - 65 * u, w: H * 0.72, rot: 90 }),
    ...battleBus(ctx, { x: -W * 0.06, y: H * 0.03, w: W * 0.86, h: H * 0.5 }, { dir: 1, rot: -9, camPitch: -10, rotY: 62, trail: 0.8, trailLen: 0.75, glow: 0.4, clouds: 0.4 }),
    agentImage(ctx, 'featAgent', { x: W * 0.42, y: H * 0.34, w: W * 0.6, h: H * 0.58 }, { name: 'Render principal', rotY: -18, fx: { glow: { on: true, color: '$glow', blur: 40, opacity: 0.5 }, fade: { on: true, dir: 'bottom', amount: 0.25 } } }),
    shape({ name: 'Dégradé bas', shape: 'rect', x: 0, y: H * 0.62, w: W, h: H * 0.38, grad: { on: true, angle: 90, from: 'rgba(0,0,0,0)', to: '$bg' } }),
    text({ name: 'Compétition', tpl: '{event}', upper: true, align: 'left', size: 22 * u, weight: 600, spacing: 0.16, color: '$accent', x: W * 0.07, y: H * 0.555, w: W * 0.5, fontRole: 'body' }),
    scriptT({ name: 'Titre manuscrit', variant: 'script', tpl: '{dropW1}', align: 'left', x: W * 0.06, y: H * 0.585, w: W * 0.6, size: 180 * u, fx: glowFx('$white', 18, 0.45) }),
    text({ name: 'Titre gras', variant: 'script', tpl: '{dropW2}', upper: true, align: 'left', x: W * 0.07, y: H * 0.72, w: W * 0.58, size: 150 * u, fx: glowFx('$glow', 30, 0.6) }),
    text({ name: 'Titre', variant: 'plain', tpl: '{dropPlain}', upper: true, align: 'left', x: W * 0.07, y: H * 0.6, w: W * 0.58, size: 200 * u, fx: glowFx('$glow', 36, 0.7) }),
    shape({ name: 'Flèches', shape: 'arrows', fill: '$accent', count: 2, x: W * 0.07, y: H * 0.858, w: 40 * u, h: 18 * u }),
    text({ name: 'Point de chute', tpl: '{dropSpot}', upper: true, align: 'left', size: 30 * u, weight: 700, spacing: 0.04, x: W * 0.07 + 56 * u, y: H * 0.85, w: W * 0.6, fontRole: 'body' }),
    text({ name: 'Date et heure', tpl: '{date} · {hour}', upper: true, align: 'left', size: 22 * u, weight: 500, spacing: 0.14, color: '$muted', x: W * 0.07 + 56 * u, y: H * 0.885, w: W * 0.6, fontRole: 'body' }),
    ...frame(ctx, { tl: gameName(ctx), tr: '{org}', bc: false }),
    ...finish(ctx),
  ];
}
// Top 1 : le titre « Top 1 » en grand, l'équipe en 3D, le Battle Bus qui repart dans le ciel derrière, les points de la game.
function top1(ctx) {
  const { W, H, u } = ctx;
  return [
    ...base(ctx, { glowY: 0.36, glow: 0.55 }),
    effect({ name: 'Faisceau', effect: 'beam', color: '$glow', amount: 0.8, themed: true, x: W * 0.05, y: 0, w: W * 0.9, h: H * 0.8 }),
    effect({ name: 'Grande étoile', effect: 'bigstar', color: '$glow', amount: ctx.use3d ? 0.32 : 0.5, themed: true, x: W * 0.2, y: H * 0.14, w: W * 0.6, h: H * 0.52 }),
    ...battleBus(ctx, { x: W * 0.05, y: H * 0.04, w: W * 0.32, h: H * 0.22 }, { dir: 1, rot: -8, opacity: 0.92, glow: 0.28, trailLen: 1.3, clouds: 0.25 }),
    ...stage(ctx, H * 0.8, {}),
    text({ name: 'Compétition', tpl: '{event} · {topGame}', upper: true, size: 22 * u, weight: 600, spacing: 0.16, color: '$muted', x: W * 0.1, y: H * 0.105, w: W * 0.8, fontRole: 'body' }),
    text({ name: 'Titre gras', variant: 'script', tpl: '{topW2}', upper: true, x: W * 0.08, y: H * 0.19, w: W * 0.84, size: 330 * u, fx: glowFx('$glow', 40, 0.75) }),
    scriptT({ name: 'Titre manuscrit', variant: 'script', tpl: '{topW1}', x: W * 0.08, y: H * 0.1, w: W * 0.84, size: 180 * u, fx: glowFx('$white', 18, 0.45) }),
    text({ name: 'Titre', variant: 'plain', tpl: '{topPlain}', upper: true, x: W * 0.08, y: H * 0.18, w: W * 0.84, size: 230 * u, fx: glowFx('$glow', 36, 0.7) }),
    ...playerRow(ctx, H * 0.83, { h: ctx.use3d ? 0.5 : 0.44, scene: { camPitch: -8, zoom: 1.12, target: 0.45, fov: 61, spread: 1.25, y: H * 0.3, h: H * 0.7, floor: { shape: 'disc', opacity: 0.84, blur: 0.53, reflect: 0.72, glow: 0.25, shadow: 0.94 } } }),
    frontSmoke(ctx, H * 0.74, 0.22),
    shape({ name: 'Dégradé bas', shape: 'rect', x: 0, y: H * 0.865, w: W, h: H * 0.135, grad: { on: true, angle: 90, from: 'rgba(0,0,0,0)', to: '$bg' } }),
    text({ name: 'Points', x: W * 0.08, y: H * 0.85, w: W * 0.84, size: 40 * u, gap: 0.5, upper: true, fontRole: 'body',
      runs: [{ tpl: '{topElims}', color: '$text', weight: 700 }, { text: 'élims', color: '$accent', weight: 600, scale: 0.6 }, { text: '·', color: '$muted', weight: 500, scale: 0.7 }, { tpl: '{topPts}', color: '$text', weight: 700 }, { text: 'pts', color: '$accent', weight: 600, scale: 0.6 }] }),
    ...frame(ctx, { tl: gameName(ctx), tr: '{event}', bl: '{org}', br: 'TOP 1' }),
    ...finish(ctx),
  ];
}

// Base d'un modèle personnalisé vierge : fond, halo, étoiles et finition « photo ».
export const blankLayers = ctx => [...base(ctx, { glowY: 0.3 }), ...finish(ctx)];

export const TEMPLATES = {
  roster: { name: 'Roster', desc: 'Annonce du line-up', look: doc => ({ grain: 1.75, vignette: 0.68, bright: 0.49, bloom: 1.1, grade: 1.15, sat: 1, contrast: 1, glow: 2, beam: 0, stars: 1.62, smoke: 1.46, floor: 0.4, ...(doc.game === 'rl' ? {} : { exposure: 0.61, key: 0.99, rim: 0.53, ambient: 1.58 }) }), build: roster, fields: ['rosTitle', 'org', 'event', 'stage', 'players'] },
  resultat: { name: 'Résultat', desc: 'Victoire ou défaite', build: resultat, fields: ['resMode', 'resTitle', 's1', 's2', 'event', 'stage', 'bo', 'org', 'adv', 'mvp', 'mvpStat'] },
  gameday: { name: 'Game Day', desc: 'Render plein cadre', build: gameday, fields: ['gdTitle', 'featAgent', 'gdSide', 'org', 'adv', 'event', 'date', 'hour'] },
  annonce: { name: 'Bienvenue / Merci', desc: 'Arrivée ou départ', build: annonce, fields: ['anTitle', 'anNames', 'anAgent1', 'anAgent2', 'anSide', 'org', 'event'] },
  tournoi: { name: 'Tournoi', desc: 'Événement et cashprize', build: tournoi, fields: ['tTitle', 'tGame', 'tDay', 'tMonth', 'tYear', 'tHour', 'tInfo1', 'tInfo2', 'tPrize', 'tPrizeLbl', 'tAgent', 'org'] },
  planning: { name: 'Planning', desc: 'Programme de la semaine', build: planning, fields: ['plTitle', 'plWeek', 'planning', 'org'] },
  recrutement: { name: 'Recrutement', desc: 'Annonce LFP / staff', build: recrutement, fields: ['recTitle', 'recSub', 'rec1', 'rec2', 'rec3', 'rec4', 'recCta', 'recNote', 'org'] },
  carte: { name: 'Carte joueur', desc: 'Profil et stats', build: carte, fields: ['cardName', 'cardTag', 'cardRole', 'cardAgent', 'stats', 'org'] },
  drop: { name: 'Drop', desc: 'Battle Bus et point de chute', games: ['fortnite'], build: drop, look: () => ({ grain: 1.5, vignette: 0.7, bloom: 1.15, grade: 1.1, glow: 1.6, stars: 1.4 }), fields: ['dropTitle', 'dropSpot', 'featAgent', 'dropSide', 'event', 'date', 'hour', 'org'] },
  top1: { name: 'Top 1', desc: 'Victoire de la game', games: ['fortnite'], build: top1, look: doc => TEMPLATES.roster.look(doc), fields: ['topTitle', 'event', 'topGame', 'topElims', 'topPts', 'players', 'org'] },
  live: { name: 'Live', desc: 'On est en direct', build: live, fields: ['liveTitleW', 'liveTitle', 'liveUrl', 'liveAgent', 'org'] },
};
