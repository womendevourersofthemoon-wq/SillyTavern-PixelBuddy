/*
 * Pixel Buddy for SillyTavern
 * A tiny pixel companion generated from the current character's avatar.
 * Works fully offline: no API calls, no keys, no network requests except
 * loading the avatar image that SillyTavern already serves locally.
 */

const MODULE = 'pixel_buddy';

const W = 24;
const H = 27;
const X0 = 2;
const HEAD_Y = 3;
const BODY_Y = 17;
const SEAT_ROW = BODY_Y + 6;

const DEFAULTS = Object.freeze({
    enabled: true,
    style: 'chibi',
    scale: 3,
    speed: 1,
    chatter: 50,
    quotes: true,
    sitOnMessages: true,
    clickThrough: false,
    phrases: '',
});

const HEAD = [
    '......OOOOOOOO......',
    '....OOHHHHHHHHOO....',
    '...OHHLLHHHHHHHHO...',
    '..OHHLHHHHHHHHHHHO..',
    '..OHHHHHHHHHHHHHHO..',
    '.OHHHHHHHHHHHHHHHHO.',
    '.OHHHHhHHHHHHhHHHHO.',
    '.OHHhSShHHHHhSShHHO.',
    '.OHhSSSSSSSSSSSShHO.',
    '.OHSSSSSSSSSSSSSSHO.',
    '.OHSSSSSSSSSSSSSSHO.',
    '.OHSSSSSSSSSSSSSSHO.',
    '..OHSSSSSSSSSSSSHO..',
    '...OOSSSSSSSSSSOO...',
];

const TORSO = [
    '.....OCCCCCCCCO.....',
    '....OCCCCAACCCCO....',
    '....OCCCCCCCCCCO....',
    '....OCCCCCCCCCCO....',
    '....OcCCCCCCCCcO....',
    '.....OccccccccO.....',
];

const LEGS = {
    stand: [
        '......OPPOOPPO......',
        '......OPPOOPPO......',
        '......OKKOOKKO......',
        '......OOO..OOO......',
    ],
    walk1: [
        '......OPPOOPPO......',
        '......OKKOOPPO......',
        '......OOOOOKKO......',
        '..........OOOO......',
    ],
    walk2: [
        '......OPPOOPPO......',
        '......OPPOOKKO......',
        '......OKKOOOOO......',
        '......OOOO..........',
    ],
    sit1: [
        '......OPPOOPPO......',
        '......OKKOOKKO......',
        '.......OO..OO.......',
        '....................',
    ],
    sit2: [
        '......OPPOOPPO......',
        '......OPPOOKKO......',
        '......OKKO.OO.......',
        '.......OO...........',
    ],
    tuck: [
        '......OPPOOPPO......',
        '.....OKKO..OKKO.....',
        '.....OOOO..OOOO.....',
        '....................',
    ],
    dangle: [
        '......OPPOOPPO......',
        '.....OPPO..OPPO.....',
        '.....OKKO..OKKO.....',
        '.....OOO....OOO.....',
    ],
    dangle2: [
        '......OPPOOPPO......',
        '......OPPO.OPPO.....',
        '......OKKO.OKKO.....',
        '......OOO...OOO.....',
    ],
};

const ARM = {
    down: [[X0 + 3, BODY_Y + 1, 'C'], [X0 + 3, BODY_Y + 2, 'C'], [X0 + 3, BODY_Y + 3, 'S']],
    up: [[X0 + 3, BODY_Y + 1, 'C'], [X0 + 2, BODY_Y, 'C'], [X0 + 1, BODY_Y - 1, 'S'], [X0 + 1, BODY_Y - 2, 'S']],
    wave: [[X0 + 3, BODY_Y + 1, 'C'], [X0 + 2, BODY_Y, 'C'], [X0 + 2, BODY_Y - 1, 'S'], [X0 + 2, BODY_Y - 2, 'S']],
    hang: [[X0, 1, 'S'], [X0, 2, 'S'], ...Array.from({ length: BODY_Y - 2 }, (_, i) => [X0, 3 + i, 'C']), [X0 + 1, BODY_Y, 'C'], [X0 + 2, BODY_Y + 1, 'C']],
    none: [],
};

const PHRASES = {
    idle: [
        'Привет, {{user}}!', 'Я тут ✦', '♪ ля-ля-ля ♪', 'Хи-хи', 'Что пишем?', '*зевает*',
        'Хочу печеньку', 'Я — {{char}}! Ну… почти.', '♥', 'Пиу-пиу!', 'Тут уютно',
        'А что дальше?', 'Обожаю этот чат', 'Хм-м…', 'Ты классный, {{user}}!', 'Бип-буп!',
    ],
    poke: ['Ай!', 'Щекотно!', 'Хи-хи!', 'Эй!', 'Ещё!', 'Не трогай~', '>_<', 'Ня!'],
    sent: ['Ого!', 'Интересно…', 'Сейчас-сейчас!', 'Хм!', 'Ну-ка, ну-ка', 'О-о-о!'],
    wake: ['А? Что?', 'Я не спал!', '!', 'Пять минуточек…'],
    fall: ['Уиии!', 'А-а-а!', 'Опа!', 'Лечу!'],
    climb: ['Хоп-хоп', 'Я скалолаз!', 'Выше!'],
    hang: ['Вишу!', 'Держусь!', 'Ух, высоко'],
    drag: ['Эээй!', 'Куда?!', 'Поставь!', 'Ва-а!'],
    hello: ['Та-дам!', 'Это я!', 'Привет-привет!', '✦ Превращение! ✦'],
};

const DEFAULT_PALETTE = {
    hair: [255, 158, 199],
    skin: [255, 224, 196],
    clothes: [156, 132, 232],
    accent: [255, 214, 92],
    eye: [70, 52, 110],
    longHair: false,
};

/* ------------------------------------------------------------------ */
/* Color helpers                                                       */
/* ------------------------------------------------------------------ */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mix = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
const shade = (c, t) => (t < 0 ? mix(c, [0, 0, 0], -t) : mix(c, [255, 255, 255], t));
const hex = (c) => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');

function hsl(c) {
    const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h * 60, s, l];
}

function withLightness(c, lo, hi) {
    const l = hsl(c)[2];
    if (l < lo) return mix(c, [255, 255, 255], (lo - l) / (1 - l));
    if (l > hi) return mix(c, [0, 0, 0], (l - hi) / l);
    return c;
}

function saturate(c, k) {
    const gray = (c[0] + c[1] + c[2]) / 3;
    return c.map(v => Math.round(clamp(gray + (v - gray) * k, 0, 255)));
}

function isSkin(c) {
    const [h, s, l] = hsl(c);
    return (h <= 50 || h >= 340) && s >= 0.12 && s <= 0.85 && l >= 0.22 && l <= 0.93 && c[0] > c[2];
}

/* ------------------------------------------------------------------ */
/* Avatar analysis (local only)                                        */
/* ------------------------------------------------------------------ */

function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('avatar load failed'));
        img.src = url;
    });
}

function canvas2d(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d', { willReadFrequently: true })];
}

function kmeans(pixels, k) {
    if (pixels.length === 0) return [];
    let centers = [];
    const step = Math.max(1, Math.floor(pixels.length / k));
    for (let i = 0; i < k; i++) centers.push(pixels[(i * step) % pixels.length].slice());
    const assign = new Array(pixels.length).fill(0);
    for (let iter = 0; iter < 8; iter++) {
        const sums = centers.map(() => [0, 0, 0, 0]);
        pixels.forEach((p, i) => {
            let best = 0, bd = Infinity;
            centers.forEach((c, j) => { const d = dist(p, c); if (d < bd) { bd = d; best = j; } });
            assign[i] = best;
            const s = sums[best]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
        });
        centers = centers.map((c, j) => (sums[j][3] ? [sums[j][0] / sums[j][3], sums[j][1] / sums[j][3], sums[j][2] / sums[j][3]] : c));
    }
    return pixels.map((_, i) => centers[assign[i]].map(Math.round));
}

async function analyzeAvatar(url) {
    const img = await loadImage(url);
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const cw = 40, ch = 60;
    const targetRatio = cw / ch;
    let sw = iw, sh = ih, sx = 0, sy = 0;
    if (iw / ih > targetRatio) { sw = ih * targetRatio; sx = (iw - sw) / 2; } else { sh = iw / targetRatio; }
    const [, ctx] = canvas2d(cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    const data = ctx.getImageData(0, 0, cw, ch).data;
    const px = (x, y) => { const i = (y * cw + x) * 4; return data[i + 3] < 128 ? null : [data[i], data[i + 1], data[i + 2]]; };

    const border = [];
    for (let y = 0; y < ch * 0.8; y++) {
        for (let x = 0; x < cw; x++) {
            if (!(x < 3 || x >= cw - 3 || y < 3)) continue;
            const c = px(x, y);
            if (c) border.push(c);
        }
    }
    const bgCache = new Map();
    const bgFactor = (c) => {
        const key = (c[0] >> 3) << 10 | (c[1] >> 3) << 5 | (c[2] >> 3);
        let f = bgCache.get(key);
        if (f === undefined) {
            let near = 0;
            for (const b of border) if (dist(b, c) < 36) near++;
            f = 1 - Math.min(0.9, (near / Math.max(1, border.length)) * 3);
            bgCache.set(key, f);
        }
        return f;
    };

    const dominant = (fx0, fy0, fx1, fy1, filter, weight) => {
        const buckets = new Map();
        for (let y = Math.floor(fy0 * ch); y < Math.ceil(fy1 * ch); y++) {
            for (let x = Math.floor(fx0 * cw); x < Math.ceil(fx1 * cw); x++) {
                const c = px(x, y);
                if (!c || (filter && !filter(c))) continue;
                const w = weight ? weight(c, x / cw, y / ch) : 1;
                if (w <= 0) continue;
                const key = (c[0] >> 4) << 8 | (c[1] >> 4) << 4 | (c[2] >> 4);
                const e = buckets.get(key) || [0, 0, 0, 0, 0];
                e[0] += c[0]; e[1] += c[1]; e[2] += c[2]; e[3]++; e[4] += w;
                buckets.set(key, e);
            }
        }
        const list = [...buckets.values()].map(e => ({ c: [e[0] / e[3], e[1] / e[3], e[2] / e[3]], w: e[4] }));
        let best = null, bestScore = 0;
        for (const a of list) {
            let score = 0;
            for (const b of list) if (dist(a.c, b.c) < 40) score += b.w;
            score *= bgFactor(a.c);
            if (score > bestScore) { bestScore = score; best = a.c; }
        }
        return bestScore >= 2 ? best.map(Math.round) : null;
    };
    const centered = (_c, fx) => Math.max(0, 1 - Math.abs(fx - 0.5) * 1.6);

    let skin = dominant(0.3, 0.15, 0.7, 0.55, isSkin, (c, fx) => centered(c, fx) * (0.2 + hsl(c)[2] ** 3)) || DEFAULT_PALETTE.skin;
    let hair = dominant(0.12, 0.0, 0.88, 0.32, c => dist(c, skin) > 55, centered) || DEFAULT_PALETTE.hair;
    let clothes = dominant(0.12, 0.72, 0.88, 1.0, c => dist(c, skin) > 55 && dist(c, hair) > 40, centered)
        || dominant(0.12, 0.72, 0.88, 1.0, c => dist(c, skin) > 55, centered)
        || DEFAULT_PALETTE.clothes;
    let eye = dominant(0.25, 0.15, 0.75, 0.5,
        c => dist(c, skin) > 45 && dist(c, hair) > 45 && hsl(c)[2] > 0.08 && hsl(c)[2] < 0.75,
        (c, fx) => centered(c, fx) * (0.15 + hsl(c)[1] ** 2)) || shade(hair, -0.45);

    let accent = null, accentScore = 0;
    const seen = new Map();
    for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
            const c = px(x, y);
            if (!c) continue;
            const [, s, l] = hsl(c);
            if (s < 0.45 || l < 0.25 || l > 0.8) continue;
            const key = (c[0] >> 5) << 6 | (c[1] >> 5) << 3 | (c[2] >> 5);
            const n = (seen.get(key) || 0) + 1;
            seen.set(key, n);
            const score = s * Math.log2(1 + n) * bgFactor(c);
            if (n >= 3 && score > accentScore && dist(c, skin) > 60 && dist(c, clothes) > 50) { accentScore = score; accent = c; }
        }
    }
    accent = accent || shade(clothes, 0.35);

    const sideRatio = (fx0, fx1) => {
        let hit = 0, total = 0;
        for (let y = Math.floor(0.42 * ch); y < Math.floor(0.7 * ch); y++) {
            for (let x = Math.floor(fx0 * cw); x < Math.ceil(fx1 * cw); x++) {
                const c = px(x, y);
                if (!c) continue;
                total++;
                if (dist(c, hair) < 50) hit++;
            }
        }
        return total ? hit / total : 0;
    };
    const longHair = sideRatio(0.1, 0.32) + sideRatio(0.68, 0.9) > 0.35;

    skin = withLightness(shade(skin, 0.08), 0.3, 0.9);
    hair = saturate(hair, 1.2);
    clothes = saturate(clothes, 1.15);
    if (dist(hair, skin) < 60) hair = shade(hair, -0.3);
    clothes = withLightness(clothes, 0.2, 0.85);
    eye = withLightness(eye, 0.12, 0.5);

    // pixel portrait for the "pixel" style: find the face by skin pixels and crop the head around it
    const k = sw / cw;
    const rows = [];
    for (let y = 0; y < ch * 0.6; y++) {
        let n = 0, minX = cw, maxX = 0, sumX = 0;
        for (let x = Math.floor(cw * 0.25); x < Math.ceil(cw * 0.75); x++) {
            const c = px(x, y);
            if (c && isSkin(c) && dist(c, skin) < 50 && dist(c, hair) > 45 && bgFactor(c) > 0.5) { n++; sumX += x; minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
        }
        rows.push({ n, w: n ? maxX - minX + 1 : 0, cx: n ? sumX / n : cw / 2 });
    }
    const faceTop = rows.findIndex((r, i) => r.n >= 3 && rows[i + 1]?.n >= 3 && rows[i + 2]?.n >= 3);
    let side, fx, fy;
    if (faceTop >= ch * 0.1) {
        const sample = rows.slice(faceTop + 1, faceTop + 6).filter(r => r.n >= 2);
        const widths = sample.map(r => r.w).sort((a, b) => a - b);
        const fw = clamp(widths.length ? widths[Math.floor(widths.length / 2)] : cw * 0.3, cw * 0.18, cw * 0.6);
        const cx = sample.length ? sample.reduce((a, r) => a + r.cx, 0) / sample.length : cw / 2;
        side = fw * 2.3 * k;
        fx = sx + cx * k - side / 2;
        fy = sy + (faceTop - fw * 0.85) * k;
    } else {
        side = sw * 0.5;
        fx = sx + (sw - side) / 2;
        fy = sy + sh * 0.07;
    }
    const fh = side * 14 / 18;
    const [, mid] = canvas2d(72, 56);
    mid.imageSmoothingEnabled = true;
    mid.imageSmoothingQuality = 'high';
    mid.drawImage(img, fx, fy, side, fh, 0, 0, 72, 56);
    const [, small] = canvas2d(18, 14);
    small.imageSmoothingEnabled = true;
    small.imageSmoothingQuality = 'high';
    small.drawImage(mid.canvas, 0, 0, 72, 56, 0, 0, 18, 14);
    const sd = small.getImageData(0, 0, 18, 14).data;
    const raw = [];
    for (let i = 0; i < 18 * 14; i++) raw.push(sd[i * 4 + 3] < 128 ? hair.slice() : [sd[i * 4], sd[i * 4 + 1], sd[i * 4 + 2]]);
    const quant = kmeans(raw, 9).map(c => {
        const gray = (c[0] + c[1] + c[2]) / 3;
        return c.map(v => Math.round(clamp(v + (v - gray) * 0.25, 0, 255)));
    });

    return { hair, skin, clothes, accent, eye, longHair, mosaic: quant };
}

function buildPalette(base) {
    const outline = mix(shade(base.hair, -0.65), [29, 20, 38], 0.5);
    return {
        O: hex(outline),
        H: hex(base.hair),
        h: hex(shade(base.hair, -0.22)),
        L: hex(shade(base.hair, 0.3)),
        S: hex(base.skin),
        s: hex(shade(base.skin, -0.12)),
        E: hex(base.eye),
        W: '#ffffff',
        B: hex(mix(base.skin, [255, 105, 140], 0.45)),
        M: '#7a2e3a',
        m: '#d9536b',
        C: hex(base.clothes),
        c: hex(shade(base.clothes, -0.22)),
        A: hex(base.accent),
        P: hex(shade(base.clothes, -0.45)),
        K: hex(mix(shade(base.accent, -0.35), [48, 36, 58], 0.4)),
    };
}

/* ------------------------------------------------------------------ */
/* Sprite composer                                                     */
/* ------------------------------------------------------------------ */

function composeGrid(look, pose) {
    const grid = Array.from({ length: H }, () => new Array(W).fill('.'));
    const put = (rows, ox, oy) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== '.' && grid[y + oy] && x + ox >= 0 && x + ox < W) grid[y + oy][x + ox] = ch;
    }));
    const overlay = (points) => {
        const placed = [];
        for (const [x, y, ch] of points) {
            if (y < 0 || y >= H || x < 0 || x >= W) continue;
            grid[y][x] = ch;
            placed.push([x, y]);
        }
        for (const [x, y] of placed) {
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nx = x + dx, ny = y + dy;
                if (ny >= 0 && ny < H && nx >= 0 && nx < W && grid[ny][nx] === '.') grid[ny][nx] = 'O';
            }
        }
    };
    const mirror = (pts) => pts.map(([x, y, ch]) => [W - 1 - x, y, ch]);
    const bob = pose.bob || 0;

    put(TORSO, X0, BODY_Y);
    put(LEGS[pose.legs] || LEGS.stand, X0, BODY_Y + 6);
    put(HEAD, X0, HEAD_Y + bob);

    if (look.longHair) {
        const lock = [];
        for (let y = HEAD_Y + 8 + bob; y <= BODY_Y + 3; y++) {
            lock.push([X0 + 1, y, 'H'], [X0, y, 'h']);
        }
        overlay([...lock, ...mirror(lock)]);
    }
    if (look.bow) {
        overlay([[X0 + 13, HEAD_Y + 1 + bob, 'A'], [X0 + 14, HEAD_Y + 1 + bob, 'A'], [X0 + 15, HEAD_Y + bob, 'A'], [X0 + 15, HEAD_Y + 2 + bob, 'A'], [X0 + 16, HEAD_Y + 1 + bob, 'A']]);
    }

    const left = ARM[pose.armL] || ARM.down;
    const right = ARM[pose.armR] || ARM.down;
    overlay([...left, ...mirror(right)]);

    return grid;
}

function drawFace(grid, pose) {
    const bob = pose.bob || 0;
    const d = pose.lookX || 0;
    const y0 = HEAD_Y + bob;
    const paint = (x, y, ch) => {
        const gx = X0 + x, gy = y0 + y;
        if (grid[gy] && (grid[gy][gx] === 'S' || grid[gy][gx] === 's')) grid[gy][gx] = ch;
    };
    for (const ex of [5, 13]) {
        const x = ex + d;
        if (pose.eyes === 'closed') {
            paint(x, 10, 'O'); paint(x + 1, 10, 'O');
        } else if (pose.eyes === 'happy') {
            paint(x, 10, 'O'); paint(x + 1, 9, 'O'); paint(x + 2, 10, 'O');
        } else if (pose.eyes === 'x') {
            paint(x, 9, 'O'); paint(x + 1, 10, 'O'); paint(x, 10, 'O'); paint(x + 1, 9, 'O');
        } else {
            paint(x, 9, 'E'); paint(x + 1, 9, 'W'); paint(x, 10, 'E'); paint(x + 1, 10, 'E');
        }
    }
    if (pose.blush !== false) {
        paint(3 + d, 11, 'B'); paint(4 + d, 11, 'B'); paint(15 + d, 11, 'B'); paint(16 + d, 11, 'B');
    }
    const mx = 9 + d;
    if (pose.mouth === 'open') {
        paint(mx, 11, 'M'); paint(mx + 1, 11, 'M'); paint(mx, 12, 'm'); paint(mx + 1, 12, 'm');
    } else if (pose.mouth === 'o') {
        paint(mx, 11, 'M'); paint(mx + 1, 11, 'M'); paint(mx, 12, 'M'); paint(mx + 1, 12, 'M');
    } else {
        paint(mx, 11, 'M'); paint(mx + 1, 11, 'M');
    }
}

function applyMosaic(grid, look, pose) {
    const bob = pose.bob || 0;
    HEAD.forEach((row, y) => [...row].forEach((ch, x) => {
        if (x < 1 || x > 18 || !'HhLS'.includes(ch)) return;
        const gy = HEAD_Y + bob + y, gx = X0 + x;
        if (grid[gy][gx] !== ch) return;
        const c = look.mosaic[y * 18 + (x - 1)];
        if (c) grid[gy][gx] = hex(c);
    }));
}

/* ------------------------------------------------------------------ */
/* Buddy                                                               */
/* ------------------------------------------------------------------ */

class PixelBuddy {
    constructor(host) {
        this.host = host;
        this.layer = document.createElement('div');
        this.layer.id = 'pixel-buddy-layer';
        this.sprite = document.createElement('div');
        this.sprite.className = 'pb-sprite';
        this.canvas = document.createElement('canvas');
        this.canvas.width = W;
        this.canvas.height = H;
        this.cctx = this.canvas.getContext('2d');
        this.sprite.appendChild(this.canvas);
        this.bubble = document.createElement('div');
        this.bubble.className = 'pb-bubble';
        this.layer.append(this.sprite, this.bubble);
        document.body.appendChild(this.layer);

        this.look = { ...DEFAULT_PALETTE, bow: true };
        this.palette = buildPalette(this.look);
        this.cache = new Map();
        this.lastKey = '';

        this.x = window.innerWidth / 2;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.mode = 'air';
        this.t = 0;
        this.dur = 1;
        this.facing = 1;
        this.surf = null;
        this.goal = null;
        this.next = null;
        this.talkUntil = 0;
        this.thinking = false;
        this.happyUntil = 0;
        this.blinkAt = performance.now() + 2000;
        this.lookX = 0;
        this.lastActive = performance.now();
        this.squash = 1;
        this.geo = null;
        this.geoAt = 0;
        this.running = false;
        this.zAt = 0;

        this.bindPointer();
        this.onVisibility = () => { if (!document.hidden) this.last = performance.now(); };
        document.addEventListener('visibilitychange', this.onVisibility);
        this.onActivity = () => { this.lastActive = performance.now(); };
        document.addEventListener('keydown', this.onActivity, { passive: true });
        document.addEventListener('pointerdown', this.onActivity, { passive: true });
    }

    get s() { return this.host.settings().scale; }
    get speed() { return this.host.settings().speed; }

    /* ---------- appearance ---------- */

    setLook(look) {
        this.look = { ...look, bow: true };
        this.palette = buildPalette(this.look);
        this.cache.clear();
        this.lastKey = '';
    }

    spriteFor(pose) {
        const style = this.host.settings().style;
        const key = [style, pose.legs, pose.armL, pose.armR, pose.eyes, pose.mouth, pose.lookX, pose.bob, pose.blush].join('|');
        let c = this.cache.get(key);
        if (c) return [c, key];
        const grid = composeGrid(this.look, pose);
        if (style === 'pixel' && this.look.mosaic) {
            applyMosaic(grid, this.look, pose);
        } else {
            drawFace(grid, pose);
        }
        const [cv, ctx] = canvas2d(W, H);
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const ch = grid[y][x];
                if (ch === '.') continue;
                ctx.fillStyle = ch.length > 1 ? ch : (this.palette[ch] || '#ff00ff');
                ctx.fillRect(x, y, 1, 1);
            }
        }
        if (this.cache.size > 200) this.cache.clear();
        this.cache.set(key, cv);
        return [cv, key];
    }

    /* ---------- geometry ---------- */

    geometry(now, force) {
        if (!force && this.geo && now - this.geoAt < 350) return this.geo;
        const vw = document.documentElement.clientWidth || window.innerWidth;
        const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const form = document.getElementById('form_sheld');
        const fr = form ? form.getBoundingClientRect() : null;
        const floorTop = fr && fr.height > 0 ? Math.min(fr.top, vh) : vh;
        const wide = !fr || fr.width < 120 || (fr.left < 12 && fr.right > vw - 12);
        const floorLeft = wide ? 0 : fr.left;
        const floorRight = wide ? vw : fr.right;
        const topBar = document.getElementById('top-settings-holder') || document.getElementById('top-bar');
        const tr = topBar ? topBar.getBoundingClientRect() : null;
        const ceil = tr && tr.height > 0 ? tr.bottom : 0;
        const chat = document.getElementById('chat');
        const cr = chat ? chat.getBoundingClientRect() : null;
        const chatTop = cr ? Math.max(cr.top, ceil) : ceil;
        const ledges = [];
        if (this.host.settings().sitOnMessages && chat) {
            const needAbove = this.s * 12;
            const consider = (el, kind, pad) => {
                const r = el.getBoundingClientRect();
                if (r.width < 30 || r.height < 4) return;
                if (r.top < chatTop + needAbove || r.top > floorTop - 30) return;
                ledges.push({ el, kind, pad });
            };
            for (const mes of chat.querySelectorAll('.mes')) {
                consider(mes, 'ledge', 10);
                const av = mes.querySelector('.avatar');
                if (av) consider(av, 'avatar', 0);
            }
        }
        this.geo = { vw, vh, floorTop, floorLeft, floorRight, wide, ceil, chatTop, ledges };
        this.geoAt = now;
        return this.geo;
    }

    surfaceRect(surf) {
        const g = this.geo;
        if (surf.kind === 'floor') return { left: g.floorLeft, right: g.floorRight, top: g.floorTop };
        if (!surf.el || !surf.el.isConnected) return null;
        const r = surf.el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return null;
        return { left: r.left + (surf.pad || 0), right: r.right - (surf.pad || 0), top: r.top };
    }

    allSurfaces() {
        return [{ kind: 'floor' }, ...this.geo.ledges];
    }

    get halfW() { return (W / 2 - X0) * this.s; }

    /* ---------- actions ---------- */

    setMode(mode, dur = 1) {
        this.mode = mode;
        this.t = 0;
        this.dur = dur;
    }

    say(text, ms = 2600) {
        const ctx = this.host.ctx();
        const out = String(text)
            .replace(/\{\{char\}\}/gi, ctx.name2 || 'бот')
            .replace(/\{\{user\}\}/gi, ctx.name1 || 'друг');
        this.bubble.textContent = out;
        this.bubble.classList.add('pb-show');
        this.bubbleThinking = false;
        this.talkUntil = performance.now() + ms;
    }

    showDots() {
        this.bubble.textContent = '';
        const dots = document.createElement('span');
        dots.className = 'pb-dots';
        dots.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
        this.bubble.appendChild(dots);
        this.bubble.classList.add('pb-show');
        this.bubbleThinking = true;
    }

    think(on) {
        clearTimeout(this.thinkTimer);
        this.thinking = on;
        if (on) {
            this.thinkTimer = setTimeout(() => this.think(false), 120000);
            this.talkUntil = 0;
            this.showDots();
            if (this.mode === 'sleep') this.wake(false);
        } else if (this.bubbleThinking) {
            this.bubble.classList.remove('pb-show');
            this.bubbleThinking = false;
        }
    }

    land(surf, rect) {
        this.surf = surf;
        this.ox = clamp(this.x - rect.left, 0, rect.right - rect.left);
        this.y = rect.top;
        this.vx = 0;
        this.vy = 0;
        this.squash = 0.72;
        this.setMode('idle', rand(0.3, 0.8));
    }

    fall(vx = 0, vy = 0) {
        this.surf = null;
        this.vx = vx;
        this.vy = vy;
        this.setMode('air', 99);
    }

    jumpTo(surf, rect, tx) {
        const g = 1700;
        const ty = rect.top;
        const peak = Math.min(this.y, ty) - rand(40, 80);
        const up = Math.sqrt(2 * g * Math.max(10, this.y - peak));
        const t1 = up / g;
        const t2 = Math.sqrt(2 * Math.max(4, ty - peak) / g);
        this.facing = tx >= this.x ? 1 : -1;
        this.squash = 0.75;
        this.fall((tx - this.x) / (t1 + t2), -up);
    }

    wake(talk = true) {
        if (this.mode === 'sleep') {
            this.setMode('idle', 1);
            this.happyUntil = 0;
            if (talk) this.say(pick(PHRASES.wake), 1800);
        }
    }

    poke() {
        this.lastActive = performance.now();
        if (this.mode === 'sleep') { this.wake(); this.hop(); return; }
        this.happyUntil = performance.now() + 1200;
        this.say(pick(PHRASES.poke), 1500);
        if (this.surf && (this.mode === 'idle' || this.mode === 'walk' || this.mode === 'run' || this.mode === 'sit')) this.hop();
    }

    hop() {
        if (!this.surf) return;
        const rect = this.surfaceRect(this.surf);
        if (!rect) return;
        this.fall(0, -420);
        this.squash = 0.75;
    }

    puff(colors, count = 22) {
        const s = this.s;
        const cx = this.x, cy = this.y - (H * s) / 2;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.className = 'pb-px';
            const a = (i / count) * Math.PI * 2 + rand(-0.2, 0.2);
            const r = rand(25, 60) * s / 3;
            p.style.left = `${cx + rand(-8, 8)}px`;
            p.style.top = `${cy + rand(-10, 10)}px`;
            p.style.setProperty('--dx', `${Math.cos(a) * r}px`);
            p.style.setProperty('--dy', `${Math.sin(a) * r}px`);
            p.style.setProperty('--sz', `${Math.max(2, Math.round(s * rand(0.8, 1.6)))}px`);
            p.style.background = pick(colors);
            p.addEventListener('animationend', () => p.remove());
            this.layer.appendChild(p);
        }
    }

    transform(look, greet) {
        const old = Object.values(this.palette);
        this.puff(old, 18);
        this.transformT = 0.7;
        this.pendingLook = look;
        this.greet = greet;
    }

    zz() {
        const z = document.createElement('div');
        z.className = 'pb-z';
        z.textContent = 'z';
        z.style.left = `${this.x + this.halfW * 0.6}px`;
        z.style.top = `${this.y - SEAT_ROW * this.s + HEAD_Y * this.s}px`;
        z.style.fontSize = `${6 + this.s * 3}px`;
        z.addEventListener('animationend', () => z.remove());
        this.layer.appendChild(z);
    }

    decide(now) {
        const st = this.host.settings();
        const g = this.geo;
        const rect = this.surf && this.surfaceRect(this.surf);
        if (!rect) { this.fall(); return; }
        const idleFor = now - this.lastActive;
        if (idleFor > 180000 && !this.thinking && Math.random() < 0.35) {
            this.setMode('sleep', rand(25, 60));
            this.happyUntil = 0;
            return;
        }
        const chatterW = st.chatter / 25;
        const options = [
            ['idle', 2.5], ['walk', 3], ['run', 1.2], ['sit', 1.8], ['wave', 0.6],
            ['talk', this.thinking ? 0 : chatterW],
        ];
        const ledges = g.ledges.filter(l => l.el !== this.surf.el);
        if (ledges.length && !this.thinking) options.push(['jump', 2.6]);
        if (this.surf.kind !== 'floor') options.push(['down', 1.2]);
        if (this.surf.kind === 'floor' && g.wide && !this.thinking) options.push(['climb', 0.9]);

        let total = options.reduce((a, o) => a + o[1], 0);
        let r = Math.random() * total;
        let choice = 'idle';
        for (const [name, w] of options) { r -= w; if (r <= 0) { choice = name; break; } }

        const width = rect.right - rect.left;
        const margin = Math.min(this.halfW, width / 2);
        switch (choice) {
            case 'walk':
            case 'run': {
                const target = rand(margin, Math.max(margin, width - margin));
                this.goal = target;
                this.setMode(choice, 20);
                break;
            }
            case 'sit':
                this.setMode('sit', rand(4, 10));
                if (Math.random() < st.chatter / 200) this.say(this.idlePhrase());
                break;
            case 'wave':
                this.setMode('wave', 1.6);
                if (Math.random() < 0.6) this.say(`Привет, {{user}}!`, 1800);
                break;
            case 'talk':
                this.setMode('idle', 3);
                this.say(this.idlePhrase());
                break;
            case 'jump': {
                const target = pick(ledges);
                const tr = this.surfaceRect(target);
                if (!tr || tr.right - tr.left < this.halfW) { this.setMode('idle', 1); break; }
                const tx = rand(tr.left + this.halfW * 0.6, tr.right - this.halfW * 0.6);
                if (Math.abs(tr.top - this.y) > g.vh * 0.6) { this.setMode('idle', 1); break; }
                this.jumpTo(target, tr, tx);
                break;
            }
            case 'down': {
                const lower = this.allSurfaces().filter(s => s.el !== this.surf.el).map(s => [s, this.surfaceRect(s)]).filter(([, r2]) => r2 && r2.top > this.y + 10);
                const [target, tr] = lower.length ? pick(lower) : [{ kind: 'floor' }, this.surfaceRect({ kind: 'floor' })];
                const tx = clamp(this.x + rand(-80, 80), tr.left + this.halfW, tr.right - this.halfW);
                this.jumpTo(target, tr, tx);
                if (Math.random() < 0.3) this.say(pick(PHRASES.fall), 1200);
                break;
            }
            case 'climb': {
                const leftWall = this.x < g.vw / 2;
                this.goal = leftWall ? this.halfW : g.vw - this.halfW;
                this.next = 'climb';
                this.climbSide = leftWall ? -1 : 1;
                this.setMode('run', 20);
                break;
            }
            default:
                this.setMode('idle', rand(1.2, 3.5));
        }
    }

    idlePhrase() {
        const custom = (this.host.settings().phrases || '').split('\n').map(s => s.trim()).filter(Boolean);
        const pool = custom.length ? [...custom, ...custom, ...PHRASES.idle] : PHRASES.idle;
        return pick(pool);
    }

    /* ---------- pointer ---------- */

    bindPointer() {
        let start = null;
        let trail = [];
        const onDown = (e) => {
            if (this.host.settings().clickThrough) return;
            e.preventDefault();
            e.stopPropagation();
            this.sprite.setPointerCapture(e.pointerId);
            start = { x: e.clientX, y: e.clientY, t: performance.now(), dragging: false, ox: this.x - e.clientX, oy: this.y - e.clientY };
            trail = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        };
        const onMove = (e) => {
            if (!start) return;
            trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
            if (trail.length > 6) trail.shift();
            if (!start.dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
                start.dragging = true;
                this.surf = null;
                this.setMode('drag', 999);
                this.say(pick(PHRASES.drag), 1400);
            }
            if (start.dragging) {
                this.x = e.clientX + start.ox;
                this.y = e.clientY + start.oy;
            }
        };
        const onUp = (e) => {
            if (!start) return;
            const was = start;
            start = null;
            try { this.sprite.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
            if (was.dragging) {
                const a = trail[0], b = trail[trail.length - 1];
                const dt = Math.max(0.016, (b.t - a.t) / 1000);
                this.fall(clamp((b.x - a.x) / dt, -900, 900), clamp((b.y - a.y) / dt, -900, 900));
            } else {
                this.poke();
            }
        };
        this.sprite.addEventListener('pointerdown', onDown);
        this.sprite.addEventListener('pointermove', onMove);
        this.sprite.addEventListener('pointerup', onUp);
        this.sprite.addEventListener('pointercancel', onUp);
        this.sprite.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    /* ---------- loop ---------- */

    start() {
        if (this.running) return;
        this.running = true;
        this.layer.style.display = '';
        this.last = performance.now();
        const geo = this.geometry(this.last, true);
        if (!this.y) { this.x = geo.vw * rand(0.3, 0.7); this.y = geo.chatTop + 20; this.fall(); }
        const loop = (now) => {
            if (!this.running) return;
            this.raf = requestAnimationFrame(loop);
            if (document.hidden) return;
            const dt = Math.min(0.05, (now - this.last) / 1000);
            this.last = now;
            this.step(now, dt);
            this.render(now);
        };
        this.raf = requestAnimationFrame(loop);
    }

    stop() {
        this.running = false;
        cancelAnimationFrame(this.raf);
        this.layer.style.display = 'none';
    }

    recall() {
        const g = this.geometry(performance.now(), true);
        this.x = g.vw / 2;
        this.y = g.chatTop + 10;
        this.fall(0, 0);
        this.say(pick(PHRASES.hello), 1600);
    }

    step(now, dt) {
        const g = this.geometry(now);
        this.t += dt;
        this.squash += (1 - this.squash) * Math.min(1, dt * 10);
        const minX = this.halfW, maxX = g.vw - this.halfW;
        const sp = this.speed;

        if (this.transformT > 0) {
            const before = this.transformT;
            this.transformT -= dt;
            if (before > 0.35 && this.transformT <= 0.35 && this.pendingLook) {
                this.setLook(this.pendingLook);
                this.pendingLook = null;
                this.puff(Object.values(this.palette), 26);
                this.squash = 0.6;
                this.happyUntil = now + 1500;
                if (this.greet) this.say(pick(PHRASES.hello), 1800);
            }
        }

        if (this.surf) {
            const rect = this.surfaceRect(this.surf);
            const valid = rect && (this.surf.kind === 'floor' || (rect.top >= g.chatTop + this.s * 6 && rect.top <= g.floorTop - 10));
            if (!valid) {
                if (Math.random() < 0.5) this.say(pick(PHRASES.fall), 1200);
                this.fall(0, 0);
            } else {
                this.ox = clamp(this.ox, 0, rect.right - rect.left);
                this.x = clamp(rect.left + this.ox, minX, maxX);
                this.y = rect.top;
            }
        }

        switch (this.mode) {
            case 'idle':
                if (now > this.blinkAt - 600 && Math.random() < dt * 0.6) this.lookX = pick([-1, 0, 0, 1]);
                if (this.t > this.dur) this.decide(now);
                break;
            case 'walk':
            case 'run': {
                const v = (this.mode === 'run' ? 125 : 48) * sp;
                const rect = this.surf && this.surfaceRect(this.surf);
                if (!rect) break;
                const gx = this.goal;
                const diff = gx - this.ox;
                this.facing = diff >= 0 ? 1 : -1;
                const stepX = Math.sign(diff) * Math.min(Math.abs(diff), v * dt);
                this.ox += stepX;
                const screenX = rect.left + this.ox;
                if (Math.abs(diff) < 1 || this.t > this.dur || screenX <= minX - 1 || screenX >= maxX + 1) {
                    if (this.next === 'climb') {
                        this.next = null;
                        this.surf = null;
                        this.x = this.climbSide < 0 ? minX : maxX;
                        this.climbTo = rand(g.ceil + H * this.s, g.floorTop - H * this.s * 1.2);
                        if (Math.random() < 0.4) this.climbTo = g.ceil;
                        this.setMode('climb', 30);
                        if (Math.random() < 0.4) this.say(pick(PHRASES.climb), 1400);
                    } else {
                        this.setMode('idle', rand(0.8, 2.5));
                    }
                }
                break;
            }
            case 'sit':
                if (this.t > this.dur) this.setMode('idle', 0.6);
                break;
            case 'wave':
                if (this.t > this.dur) this.setMode('idle', 0.8);
                break;
            case 'sleep':
                if (now - this.zAt > 1300) { this.zAt = now; this.zz(); }
                if (this.t > this.dur) {
                    this.setMode('idle', 1.5);
                    if (Math.random() < 0.5) this.say('*потягивается*', 1800);
                }
                break;
            case 'climb': {
                const top = this.climbTo <= g.ceil ? g.ceil + H * this.s - this.s : this.climbTo;
                this.y -= 55 * sp * dt;
                this.x = this.climbSide < 0 ? minX : maxX;
                if (this.y <= top) {
                    this.y = top;
                    if (this.climbTo <= g.ceil) {
                        this.y = g.ceil;
                        this.setMode('hang', rand(3, 7));
                        this.goal = clamp(this.x + rand(-140, 140), minX, maxX);
                        if (Math.random() < 0.5) this.say(pick(PHRASES.hang), 1500);
                    } else {
                        this.setMode('cling', rand(0.8, 2));
                    }
                }
                if (this.y > g.floorTop) this.fall();
                break;
            }
            case 'cling':
                this.x = this.climbSide < 0 ? minX : maxX;
                if (this.t > this.dur) {
                    this.facing = -this.climbSide;
                    this.fall(-this.climbSide * rand(120, 260), -rand(250, 420));
                    if (Math.random() < 0.5) this.say(pick(PHRASES.fall), 1200);
                }
                break;
            case 'hang': {
                this.y = g.ceil;
                const diff = this.goal - this.x;
                if (Math.abs(diff) > 2) { this.x += Math.sign(diff) * 30 * sp * dt; this.facing = Math.sign(diff); }
                this.x = clamp(this.x, minX, maxX);
                if (this.t > this.dur) {
                    this.y = g.ceil + H * this.s;
                    this.fall(0, 0);
                    if (Math.random() < 0.6) this.say(pick(PHRASES.fall), 1200);
                }
                break;
            }
            case 'air': {
                const prevY = this.y;
                this.vy += 1700 * dt;
                this.vy = Math.min(this.vy, 1400);
                this.x += this.vx * dt;
                this.y += this.vy * dt;
                if (this.x < minX) { this.x = minX; this.vx = Math.abs(this.vx) * 0.5; }
                if (this.x > maxX) { this.x = maxX; this.vx = -Math.abs(this.vx) * 0.5; }
                if (this.y - H * this.s < 0 && this.vy < 0) { this.vy = 0; }
                if (this.vx) this.facing = this.vx > 0 ? 1 : -1;
                if (this.vy > 0) {
                    let landed = false;
                    for (const s of this.allSurfaces()) {
                        const r = this.surfaceRect(s);
                        if (!r) continue;
                        if (s.kind !== 'floor' && (r.top < g.chatTop + this.s * 6 || r.top > g.floorTop - 10)) continue;
                        if (this.x < r.left || this.x > r.right) continue;
                        if (prevY <= r.top + 1 && this.y >= r.top) { this.land(s, r); landed = true; break; }
                    }
                    if (!landed && this.y >= g.floorTop) this.land({ kind: 'floor' }, this.surfaceRect({ kind: 'floor' }));
                }
                break;
            }
            case 'drag':
                break;
            default:
                this.setMode('idle', 1);
        }

        if (this.mode !== 'air' && this.mode !== 'drag' && this.mode !== 'climb' && this.mode !== 'cling' && this.mode !== 'hang' && !this.surf) {
            this.fall();
        }

        if (this.talkUntil && now > this.talkUntil) {
            this.talkUntil = 0;
            if (this.thinking) this.showDots();
            else this.bubble.classList.remove('pb-show');
        }
    }

    pose(now) {
        const t = now / 1000;
        const sp = this.speed;
        const talking = this.talkUntil > now && !this.bubbleThinking;
        const happy = this.happyUntil > now;
        if (now > this.blinkAt) {
            if (now > this.blinkAt + 130) this.blinkAt = now + rand(1800, 5200);
        }
        const blinking = now > this.blinkAt && now < this.blinkAt + 130;
        const p = {
            legs: 'stand', armL: 'down', armR: 'down',
            eyes: blinking ? 'closed' : (happy ? 'happy' : 'open'),
            mouth: talking ? (Math.floor(t * 8) % 2 ? 'open' : 'closed') : 'closed',
            lookX: this.lookX,
            bob: 0,
            blush: true,
            anchor: 'feet',
        };
        switch (this.mode) {
            case 'idle':
                p.bob = Math.floor(t * 1.6) % 2;
                if (this.thinking) { p.lookX = Math.floor(t * 0.7) % 2 ? 1 : -1; }
                break;
            case 'walk':
            case 'run': {
                const f = Math.floor(t * (this.mode === 'run' ? 11 : 6) * sp) % 4;
                p.legs = f === 0 ? 'walk1' : f === 2 ? 'walk2' : 'stand';
                p.bob = f % 2;
                p.lookX = this.facing;
                if (this.mode === 'run') { p.armL = f < 2 ? 'up' : 'down'; p.armR = f < 2 ? 'down' : 'up'; }
                break;
            }
            case 'sit':
                p.legs = Math.floor(t * 2.4) % 2 ? 'sit1' : 'sit2';
                p.anchor = 'seat';
                break;
            case 'sleep':
                p.legs = 'sit1';
                p.anchor = 'seat';
                p.eyes = 'closed';
                p.bob = Math.floor(t * 0.8) % 2;
                p.mouth = 'closed';
                break;
            case 'wave':
                p.armR = Math.floor(t * 6) % 2 ? 'wave' : 'up';
                p.eyes = blinking ? 'closed' : 'happy';
                break;
            case 'climb': {
                const f = Math.floor(t * 5 * sp) % 2;
                p.armL = f ? 'up' : 'down';
                p.armR = f ? 'down' : 'up';
                p.legs = f ? 'dangle' : 'dangle2';
                p.lookX = this.climbSide < 0 ? 1 : -1;
                break;
            }
            case 'cling':
                p.armL = this.climbSide < 0 ? 'up' : 'down';
                p.armR = this.climbSide < 0 ? 'down' : 'up';
                p.legs = 'dangle';
                p.lookX = this.climbSide < 0 ? 1 : -1;
                break;
            case 'hang':
                p.armL = 'hang';
                p.armR = 'hang';
                p.legs = Math.floor(t * 2.5) % 2 ? 'dangle' : 'dangle2';
                p.anchor = 'top';
                break;
            case 'air':
                p.legs = this.vy < 0 ? 'tuck' : 'dangle';
                p.armL = 'up';
                p.armR = 'up';
                p.mouth = talking ? p.mouth : (this.vy > 300 ? 'o' : 'closed');
                break;
            case 'drag':
                p.legs = Math.floor(t * 6) % 2 ? 'dangle' : 'dangle2';
                p.armL = 'up';
                p.armR = 'up';
                p.eyes = 'x';
                p.mouth = talking ? p.mouth : 'o';
                break;
        }
        return p;
    }

    render(now) {
        const s = this.s;
        const p = this.pose(now);
        const [cv, key] = this.spriteFor(p);
        if (key !== this.lastKey) {
            this.cctx.clearRect(0, 0, W, H);
            this.cctx.drawImage(cv, 0, 0);
            this.lastKey = key;
        }
        let top;
        if (p.anchor === 'seat') top = this.y - SEAT_ROW * s;
        else if (p.anchor === 'top') top = this.y - s;
        else top = this.y - H * s;
        const left = this.x - (W * s) / 2;
        const sw = W * s, sh = H * s;
        if (this.sprite._w !== sw) {
            this.sprite.style.width = `${sw}px`;
            this.sprite.style.height = `${sh}px`;
            this.sprite._w = sw;
        }
        let sx = 1, sy = 1;
        if (this.mode === 'air' && this.vy < -100) { sx = 0.9; sy = 1.1; }
        if (this.squash < 0.99) { sy = this.squash; sx = 1 + (1 - this.squash) * 0.8; }
        let extra = '';
        if (this.transformT > 0) {
            const k = this.transformT > 0.35 ? (this.transformT - 0.35) / 0.35 : this.transformT / 0.35;
            const sc = 0.35 + 0.65 * (1 - k);
            extra = ` scale(${sc.toFixed(3)})`;
            this.canvas.style.filter = `brightness(${(1 + k * 2.5).toFixed(2)})`;
        } else if (this.canvas.style.filter) {
            this.canvas.style.filter = '';
        }
        this.sprite.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
        this.canvas.style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})${extra}`;

        if (this.bubble.classList.contains('pb-show')) {
            const bw = this.bubble.offsetWidth, bh = this.bubble.offsetHeight;
            const vw = this.geo ? this.geo.vw : window.innerWidth;
            const headTop = top + (HEAD_Y + 1) * s;
            let by = headTop - bh - 8;
            let below = false;
            if (by < (this.geo ? this.geo.ceil : 0) + 2) { by = top + sh + 6; below = true; }
            const bx = clamp(this.x - bw / 2, 4, vw - bw - 4);
            this.bubble.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
            this.bubble.style.setProperty('--tail', `${clamp(this.x - bx, 10, bw - 10)}px`);
            this.bubble.classList.toggle('pb-below', below);
        }
    }

    destroy() {
        this.stop();
        document.removeEventListener('visibilitychange', this.onVisibility);
        document.removeEventListener('keydown', this.onActivity);
        document.removeEventListener('pointerdown', this.onActivity);
        this.layer.remove();
    }
}

/* ------------------------------------------------------------------ */
/* SillyTavern glue                                                    */
/* ------------------------------------------------------------------ */

function getCtx() {
    return globalThis.SillyTavern.getContext();
}

function getSettings() {
    const ext = getCtx().extensionSettings;
    if (!ext[MODULE]) ext[MODULE] = {};
    const s = ext[MODULE];
    for (const [k, v] of Object.entries(DEFAULTS)) if (s[k] === undefined) s[k] = v;
    return s;
}

function currentAvatar() {
    const ctx = getCtx();
    try {
        if (ctx.groupId) {
            const msg = [...(ctx.chat || [])].reverse().find(m => !m.is_user && !m.is_system && m.original_avatar);
            let file = msg?.original_avatar;
            if (!file) {
                const group = (ctx.groups || []).find(g => g.id == ctx.groupId);
                file = group?.members?.[0];
            }
            return file ? { file, url: ctx.getThumbnailUrl('avatar', file) } : null;
        }
        const ch = ctx.characters?.[ctx.characterId];
        if (ch?.avatar) return { file: ch.avatar, url: ctx.getThumbnailUrl('avatar', ch.avatar) };
    } catch (e) {
        console.warn('[Pixel Buddy] avatar lookup failed', e);
    }
    return null;
}

function messageSnippet(text) {
    if (!text) return '';
    const doc = new DOMParser().parseFromString(String(text), 'text/html');
    doc.querySelectorAll('style, script, template').forEach(e => e.remove());
    const plain = (doc.body?.textContent || '').replace(/[*_`~#>|\\]/g, '').replace(/\s+/g, ' ').trim();
    if (!plain) return '';
    const quotes = [...plain.matchAll(/["“«„]([^"”»“«]{4,90})["”»“]/g)].map(m => m[1].trim());
    const sentences = plain.split(/(?<=[.!?…])\s+/).map(s => s.trim()).filter(s => s.length >= 4);
    const pool = quotes.length ? quotes : sentences;
    let out = pick(pool.length ? pool : [plain]);
    if (out.length > 60) out = out.slice(0, 57).trimEnd() + '…';
    return out;
}

const SETTINGS_HTML = `
<div id="pixel_buddy_settings" class="pixel-buddy-settings">
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>Pixel Buddy</b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content">
      <label class="checkbox_label"><input type="checkbox" id="pb_enabled"><span>Показывать пиксельного друга</span></label>
      <label for="pb_style">Внешность</label>
      <select id="pb_style" class="text_pole">
        <option value="chibi">Милый чиби (цвета из аватарки)</option>
        <option value="pixel">Пиксель-аватар (лицо из аватарки)</option>
      </select>
      <label for="pb_scale">Размер: <span id="pb_scale_val"></span></label>
      <input type="range" id="pb_scale" min="2" max="5" step="1">
      <label for="pb_speed">Скорость: <span id="pb_speed_val"></span></label>
      <input type="range" id="pb_speed" min="0.5" max="2" step="0.1">
      <label for="pb_chatter">Болтливость: <span id="pb_chatter_val"></span></label>
      <input type="range" id="pb_chatter" min="0" max="100" step="5">
      <label class="checkbox_label"><input type="checkbox" id="pb_quotes"><span>Цитировать реплики бота из чата</span></label>
      <label class="checkbox_label"><input type="checkbox" id="pb_ledges"><span>Прыгать и сидеть на сообщениях</span></label>
      <label class="checkbox_label"><input type="checkbox" id="pb_through"><span>Пропускать касания сквозь него</span></label>
      <label for="pb_phrases">Свои фразы (по одной в строке, можно {{char}} и {{user}})</label>
      <textarea id="pb_phrases" class="text_pole" rows="3" placeholder="Я люблю тебя, {{user}}!"></textarea>
      <div class="flex-container">
        <div id="pb_recall" class="menu_button menu_button_icon"><i class="fa-solid fa-hand-sparkles"></i><span>Позвать</span></div>
        <div id="pb_redraw" class="menu_button menu_button_icon"><i class="fa-solid fa-wand-magic-sparkles"></i><span>Превратить заново</span></div>
      </div>
      <small class="pb-note">Без API и ключей: всё рисуется в браузере из аватарки персонажа.</small>
    </div>
  </div>
</div>`;

let buddy = null;
let currentFile = undefined;
let loadToken = 0;

const host = {
    settings: getSettings,
    ctx: getCtx,
};

async function refreshAvatar(animate, greet = animate) {
    if (!buddy) return;
    const av = currentAvatar();
    const file = av ? av.file : null;
    if (file === currentFile && !animate) return;
    currentFile = file;
    const token = ++loadToken;
    let look = { ...DEFAULT_PALETTE };
    if (av) {
        try {
            look = await analyzeAvatar(av.url);
        } catch (e) {
            console.warn('[Pixel Buddy] could not read avatar, using default look', e);
        }
    }
    if (token !== loadToken || !buddy) return;
    if (animate && buddy.running) buddy.transform(look, greet);
    else buddy.setLook(look);
}

function applyEnabled() {
    const s = getSettings();
    if (s.enabled) {
        if (!buddy) {
            buddy = new PixelBuddy(host);
            currentFile = undefined;
            refreshAvatar(false);
        }
        buddy.layer.classList.toggle('pb-through', !!s.clickThrough);
        buddy.start();
    } else if (buddy) {
        buddy.destroy();
        buddy = null;
    }
}

function bindSettings() {
    const ctx = getCtx();
    const s = getSettings();
    const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!container) return;
    container.insertAdjacentHTML('beforeend', SETTINGS_HTML);
    const $ = (id) => document.getElementById(id);
    const save = () => ctx.saveSettingsDebounced();
    const labels = () => {
        $('pb_scale_val').textContent = `${s.scale}×`;
        $('pb_speed_val').textContent = `${Number(s.speed).toFixed(1)}×`;
        $('pb_chatter_val').textContent = `${s.chatter}%`;
    };
    $('pb_enabled').checked = s.enabled;
    $('pb_style').value = s.style;
    $('pb_scale').value = s.scale;
    $('pb_speed').value = s.speed;
    $('pb_chatter').value = s.chatter;
    $('pb_quotes').checked = s.quotes;
    $('pb_ledges').checked = s.sitOnMessages;
    $('pb_through').checked = s.clickThrough;
    $('pb_phrases').value = s.phrases;
    labels();

    $('pb_enabled').addEventListener('change', (e) => { s.enabled = e.target.checked; save(); applyEnabled(); });
    $('pb_style').addEventListener('change', (e) => {
        s.style = e.target.value; save();
        if (buddy) { buddy.cache.clear(); buddy.lastKey = ''; refreshAvatar(true, false); }
    });
    $('pb_scale').addEventListener('input', (e) => { s.scale = Number(e.target.value); labels(); save(); if (buddy) buddy.geo = null; });
    $('pb_speed').addEventListener('input', (e) => { s.speed = Number(e.target.value); labels(); save(); });
    $('pb_chatter').addEventListener('input', (e) => { s.chatter = Number(e.target.value); labels(); save(); });
    $('pb_quotes').addEventListener('change', (e) => { s.quotes = e.target.checked; save(); });
    $('pb_ledges').addEventListener('change', (e) => { s.sitOnMessages = e.target.checked; save(); if (buddy) buddy.geo = null; });
    $('pb_through').addEventListener('change', (e) => { s.clickThrough = e.target.checked; save(); applyEnabled(); });
    $('pb_phrases').addEventListener('input', (e) => { s.phrases = e.target.value; save(); });
    $('pb_recall').addEventListener('click', () => { if (buddy) buddy.recall(); });
    $('pb_redraw').addEventListener('click', () => { refreshAvatar(true); });
}

function bindEvents() {
    const ctx = getCtx();
    const { eventSource } = ctx;
    const ev = ctx.eventTypes || ctx.event_types;
    eventSource.on(ev.CHAT_CHANGED, () => setTimeout(() => refreshAvatar(true), 50));
    if (ev.GROUP_MEMBER_DRAFTED) eventSource.on(ev.GROUP_MEMBER_DRAFTED, () => setTimeout(() => refreshAvatar(true), 50));
    eventSource.on(ev.GENERATION_STARTED, (type, _opts, dryRun) => { if (!dryRun && type !== 'quiet' && buddy) buddy.think(true); });
    const stopThinking = () => { if (buddy) buddy.think(false); };
    eventSource.on(ev.GENERATION_ENDED, stopThinking);
    if (ev.GENERATION_STOPPED) eventSource.on(ev.GENERATION_STOPPED, stopThinking);
    eventSource.on(ev.MESSAGE_SENT, () => {
        if (!buddy) return;
        buddy.lastActive = performance.now();
        buddy.wake(false);
        if (Math.random() < getSettings().chatter / 100) buddy.say(pick(PHRASES.sent), 1600);
    });
    eventSource.on(ev.MESSAGE_RECEIVED, (id, type) => {
        if (!buddy) return;
        buddy.think(false);
        const s = getSettings();
        const msg = getCtx().chat?.[id];
        if (!msg || msg.is_user || msg.is_system) return;
        if (getCtx().groupId) setTimeout(() => refreshAvatar(true, false), 50);
        if (!s.quotes || Math.random() > Math.max(0.15, s.chatter / 100)) return;
        const text = messageSnippet(msg.mes);
        if (text) setTimeout(() => { if (buddy) { buddy.wake(false); buddy.say(text, 3800); } }, type === 'first_message' ? 2200 : 600);
    });
}

(function init() {
    if (!globalThis.SillyTavern?.getContext) {
        console.warn('[Pixel Buddy] SillyTavern context not found');
        return;
    }
    const boot = () => {
        bindSettings();
        bindEvents();
        applyEnabled();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
    else boot();
})();

export { analyzeAvatar, buildPalette, composeGrid, drawFace, applyMosaic, PixelBuddy, messageSnippet, W, H };
