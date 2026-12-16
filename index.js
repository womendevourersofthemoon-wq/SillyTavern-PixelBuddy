/*
 * Pixel Buddy for SillyTavern
 * A tiny pixel companion built from the current character: its avatar (or a photo you upload),
 * its description, personality and lorebook. Works fully offline: no LLM/API calls, no keys.
 * The only requests are to your own SillyTavern server (the avatar thumbnail and the lorebook file).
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
    readCard: true,
    sitOnMessages: true,
    clickThrough: false,
    phrases: '',
    chars: {},
});

/* ------------------------------------------------------------------ */
/* Sprite templates (20 px wide, drawn at X0)                          */
/* ------------------------------------------------------------------ */

const HEADS = {
    bob: [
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
    ],
    short: [
        '......OOOOOOOO......',
        '....OOHHHHHHHHOO....',
        '...OHHLLHHHHHHHHO...',
        '..OHHLHHHHHHHHHHHO..',
        '..OHHHHHHHHHHHHHHO..',
        '.OHHHHHHHHHHHHHHHHO.',
        '.OHHHHHHhHHHHHHHHHO.',
        '.OHHhSSSShHHhSSSHHO.',
        '.OHhSSSSSSSSSSSShHO.',
        '.OhSSSSSSSSSSSSSShO.',
        '.OSSSSSSSSSSSSSSSSO.',
        '..OSSSSSSSSSSSSSSO..',
        '..OSSSSSSSSSSSSSSO..',
        '...OOSSSSSSSSSSOO...',
    ],
    messy: [
        '......OOOOOOOO......',
        '....OOHHHHHHHHOO....',
        '...OHHLLHHHHHHHHO...',
        '..OHHLHHHHHHHHHHHO..',
        '..OHHHHHHHHHHHHHHO..',
        '.OHHHHHHHHHHHHHHHHO.',
        '.OHHHHhHHHHhHHHHHHO.',
        '.OHHhHShHHHhSShHHHO.',
        '.OHhSSSSSSSSSSSShHO.',
        '.OhSSSSSSSSSSSSSShO.',
        '.OSSSSSSSSSSSSSSSSO.',
        '..OSSSSSSSSSSSSSSO..',
        '..OSSSSSSSSSSSSSSO..',
        '...OOSSSSSSSSSSOO...',
    ],
    slick: [
        '......OOOOOOOO......',
        '....OOHHHHHHHHOO....',
        '...OHHLLHHHHHHHHO...',
        '..OHHLHHHHHHHHHHHO..',
        '..OHHHHHHHHHHHHHHO..',
        '.OHHHHHHHHHHHHHHHHO.',
        '.OHhhhhhhhhhhhhhhHO.',
        '.OHSSSSSSSSSSSSSSHO.',
        '.OhSSSSSSSSSSSSSShO.',
        '.OSSSSSSSSSSSSSSSSO.',
        '.OSSSSSSSSSSSSSSSSO.',
        '..OSSSSSSSSSSSSSSO..',
        '..OSSSSSSSSSSSSSSO..',
        '...OOSSSSSSSSSSOO...',
    ],
};
HEADS.bald = HEADS.short.map(r => r.replace(/[HhL]/g, 'S'));
HEADS.spiky = HEADS.messy;
HEADS.long = HEADS.bob;
HEADS.ponytail = HEADS.bob;
HEADS.twintails = HEADS.bob;
HEADS.bun = HEADS.bob;

const TORSOS = {
    casual: [
        '.....OCCCCCCCCO.....',
        '....OCCCCCCCCCCO....',
        '....OCCCCCCCCCCO....',
        '....OCCCCCCCCCCO....',
        '....OcCCCCCCCCcO....',
        '.....OccccccccO.....',
    ],
    suit: [
        '.....OCDDTTDDCO.....',
        '....OCCCDTTDCCCO....',
        '....OCCCCTTCCCCO....',
        '....OCCCCTTCCCCO....',
        '....OcCCCCCCCCcO....',
        '.....OccccccccO.....',
    ],
    jacket: [
        '.....OCDDDDDDCO.....',
        '....OCCCDDDDCCCO....',
        '....OCCCCDDCCCCO....',
        '....OCCCCDDCCCCO....',
        '....OcCCCCCCCCcO....',
        '.....OccccccccO.....',
    ],
    tux: [
        '.....OCDTTTTDCO.....',
        '....OCCCDDDDCCCO....',
        '....OCCCCDDCCCCO....',
        '....OCCCCDDCCCCO....',
        '....OcCCCCCCCCcO....',
        '.....OccccccccO.....',
    ],
    hoodie: [
        '....OcCCCCCCCCcO....',
        '....OCCCDCCDCCCO....',
        '....OCCCDCCDCCCO....',
        '....OCCCCCCCCCCO....',
        '....OCCccccccCCO....',
        '.....OccccccccO.....',
    ],
    dress: [
        '.....OCCCCCCCCO.....',
        '....OCCCCAACCCCO....',
        '....OCCCCCCCCCCO....',
        '....OcCCCCCCCCcO....',
        '...OCCCCCCCCCCCCO...',
        '...OccccccccccccO...',
    ],
    skirt: [
        '.....OCCCCCCCCO.....',
        '....OCCCCCCCCCCO....',
        '....OCCCCCCCCCCO....',
        '....ODDDDDDDDDDO....',
        '...ODDDDDDDDDDDDO...',
        '...OddddddddddddO...',
    ],
    school: [
        '.....ODDDDDDDDO.....',
        '....ODDDDTTDDDDO....',
        '....ODDDDTTDDDDO....',
        '....ODDDDDDDDDDO....',
        '....OCCCCCCCCCCO....',
        '.....OccccccccO.....',
    ],
    armor: [
        '.....OCDCCCCDCO.....',
        '....OCCDCCCCDCCO....',
        '....OCCCCDDCCCCO....',
        '....OcCCCCCCCCcO....',
        '....OAAAAAAAAAAO....',
        '.....OccccccccO.....',
    ],
    kimono: [
        '.....OCDCCCCCCO.....',
        '....OCCDCCCCCCCO....',
        '....OCCCDCCCCCCO....',
        '....OAAAAAAAAAAO....',
        '....OCCCCDCCCCCO....',
        '.....OccccccccO.....',
    ],
    robe: [
        '.....OCDCCCCDCO.....',
        '....OCCCDCCDCCCO....',
        '....OCCCCDDCCCCO....',
        '....OCCCCCCCCCCO....',
        '....OAAAAAAAAAAO....',
        '.....OccccccccO.....',
    ],
};
TORSOS.tshirt = TORSOS.casual;
TORSOS.tank = TORSOS.casual;
TORSOS.uniform = TORSOS.jacket;

const SLEEVES = {
    casual: ['C', 'C'], suit: ['C', 'C'], jacket: ['C', 'C'], tux: ['C', 'C'], hoodie: ['C', 'C'],
    dress: ['C', 'S'], skirt: ['C', 'S'], school: ['D', 'D'], armor: ['C', 'C'], kimono: ['C', 'C'],
    robe: ['C', 'C'], tshirt: ['C', 'S'], tank: ['S', 'S'], uniform: ['C', 'C'],
};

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

/* Arms use 1 (upper sleeve), 2 (lower sleeve), S (hand); mirrored for the right side. */
const ARM = {
    down: [[X0 + 3, BODY_Y + 1, '1'], [X0 + 3, BODY_Y + 2, '2'], [X0 + 3, BODY_Y + 3, 'Z']],
    up: [[X0 + 3, BODY_Y + 1, '1'], [X0 + 2, BODY_Y, '2'], [X0 + 1, BODY_Y - 1, 'Z'], [X0 + 1, BODY_Y - 2, 'Z']],
    wave: [[X0 + 3, BODY_Y + 1, '1'], [X0 + 2, BODY_Y, '2'], [X0 + 2, BODY_Y - 1, 'Z'], [X0 + 2, BODY_Y - 2, 'Z']],
    hang: [[X0, 1, 'Z'], [X0, 2, 'Z'], ...Array.from({ length: BODY_Y - 2 }, (_, i) => [X0, 3 + i, '1']), [X0 + 1, BODY_Y, '1'], [X0 + 2, BODY_Y + 1, '1']],
    none: [],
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
    return (h <= 50 || h >= 340) && s >= 0.12 && s <= 0.8 && l >= 0.32 && l <= 0.93 && c[0] > c[2];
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

    const skinPx = [];
    for (let y = Math.floor(0.15 * ch); y < Math.ceil(0.55 * ch); y++) {
        for (let x = Math.floor(0.3 * cw); x < Math.ceil(0.7 * cw); x++) {
            const c = px(x, y);
            if (c && isSkin(c) && bgFactor(c) > 0.4) skinPx.push(c);
        }
    }
    let skin = DEFAULT_PALETTE.skin;
    if (skinPx.length >= 6) {
        skinPx.sort((p, q) => hsl(p)[2] - hsl(q)[2]);
        const top = skinPx.slice(Math.floor(skinPx.length * 0.55), Math.max(Math.floor(skinPx.length * 0.9), Math.floor(skinPx.length * 0.55) + 1));
        skin = [0, 1, 2].map(i => Math.round(top.reduce((a, p) => a + p[i], 0) / top.length));
    }
    let hair = dominant(0.12, 0.0, 0.88, 0.32, c => dist(c, skin) > 55, centered) || DEFAULT_PALETTE.hair;
    let clothes = dominant(0.3, 0.72, 0.7, 1.0, c => dist(c, skin) > 55, centered)
        || dominant(0.12, 0.72, 0.88, 1.0, null, centered)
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
        for (let y = Math.floor(0.4 * ch); y < Math.floor(0.62 * ch); y++) {
            for (let x = Math.floor(fx0 * cw); x < Math.ceil(fx1 * cw); x++) {
                const c = px(x, y);
                if (!c) continue;
                total++;
                if (dist(c, hair) < 50) hit++;
            }
        }
        return total ? hit / total : 0;
    };
    const longHair = sideRatio(0.1, 0.32) + sideRatio(0.68, 0.9) > 0.35 && dist(hair, clothes) > 60;

    skin = withLightness(shade(skin, 0.08), 0.3, 0.9);
    hair = saturate(hair, 1.2);
    clothes = saturate(clothes, 1.15);
    if (dist(hair, skin) < 60) hair = shade(hair, -0.3);
    clothes = withLightness(clothes, 0.2, 0.85);
    if (dist(eye, skin) < 70) eye = mix(hair, [40, 30, 34], 0.5);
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


/* ------------------------------------------------------------------ */
/* Reading the character card and lorebook (plain text, no API)        */
/* ------------------------------------------------------------------ */

const LB = '(?<![a-zа-яё])';

function vocab(en = [], ru = []) {
    const parts = [...en.map(w => `${w}(?![a-z])`), ...ru.map(w => `${w}[а-яё]*`)];
    return new RegExp(`${LB}(?:${parts.join('|')})`, 'i');
}

const COLOR_NAMES = ['чёрный', 'тёмно-коричневый', 'медный', 'каштановый', 'русый', 'рыжий', 'красный', 'бордовый', 'золотистый', 'платиновый', 'серебристый', 'белый', 'серый', 'розовый', 'голубой', 'тёмно-синий', 'синий', 'бирюзовый', 'изумрудный', 'зелёный', 'оливковый', 'фиолетовый', 'сиреневый', 'янтарный', 'жёлтый', 'бежевый'];
const SKIN_NAMES = ['бледная', 'светлая', 'смуглая', 'бронзовая', 'коричневая', 'тёмная'];

const COLOR_VOCAB = [
    [[34, 31, 38], ['jet[- ]?black', 'pitch[- ]?black', 'raven', 'black', 'ebony', 'onyx', 'obsidian'], ['черн', 'чёрн', 'воронов', 'смоляны']],
    [[72, 46, 34], ['dark[- ]brown', 'chocolate', 'espresso', 'coffee'], ['тёмно-каштан', 'темно-каштан', 'шоколадн', 'кофейн']],
    [[140, 62, 40], ['auburn', 'mahogany', 'copper', 'rust'], ['медн', 'медно']],
    [[112, 74, 48], ['brown', 'brunette', 'chestnut', 'hazel', 'walnut', 'umber'], ['коричнев', 'каштан', 'кари[ейхм]', 'карие', 'карий', 'орехов']],
    [[160, 120, 80], ['light[- ]brown', 'dirty[- ]blonde?', 'sandy', 'mousy'], ['русы', 'русо']],
    [[215, 110, 50], ['ginger', 'orange', 'tangerine'], ['рыж', 'оранжев']],
    [[200, 52, 58], ['red', 'crimson', 'scarlet', 'ruby', 'cherry', 'blood[- ]red'], ['красн', 'алы[йеях]', 'алая', 'багров', 'рубинов']],
    [[115, 30, 48], ['burgundy', 'maroon', 'wine', 'oxblood'], ['бордов', 'винн']],
    [[240, 205, 115], ['blonde?', 'golden', 'gold', 'honey', 'flaxen', 'wheat', 'straw'], ['блонд', 'золот', 'пшеничн', 'светлые', 'светлых', 'светлыми']],
    [[236, 230, 212], ['platinum', 'ash[- ]blonde?'], ['платинов']],
    [[198, 204, 214], ['silver', 'silvery', 'steel'], ['серебр', 'стальн']],
    [[244, 244, 246], ['white', 'snow', 'snowy', 'ivory', 'pearl'], ['бел(?:ый|ая|ое|ые|ого|ой|ую|ых|ыми|оснеж)', 'снежн', 'жемчужн']],
    [[150, 150, 156], ['gr[ae]y', 'ash', 'ashen', 'charcoal', 'graphite'], ['сер(?:ый|ая|ое|ые|ого|ой|ую|ых|ыми)', 'пепельн', 'графит']],
    [[245, 150, 190], ['pink', 'rose', 'rosy', 'magenta', 'fuchsia', 'bubblegum', 'salmon'], ['розов', 'малинов', 'фукси']],
    [[150, 200, 240], ['light[- ]blue', 'sky[- ]blue', 'baby[- ]blue', 'ice[- ]blue', 'icy'], ['голуб', 'небесн']],
    [[42, 52, 102], ['navy', 'midnight[- ]blue', 'dark[- ]blue', 'indigo'], ['темно-син', 'тёмно-син', 'индиго']],
    [[70, 110, 210], ['blue', 'azure', 'sapphire', 'cobalt', 'cerulean'], ['син(?:ий|яя|ее|ие|его|ей|юю|их|ими)', 'лазурн', 'сапфир']],
    [[60, 180, 180], ['teal', 'turquoise', 'cyan', 'aqua', 'aquamarine'], ['бирюз', 'аквамарин']],
    [[46, 125, 80], ['emerald', 'jade', 'forest[- ]green', 'dark[- ]green'], ['изумруд', 'темно-зел', 'тёмно-зел']],
    [[80, 165, 85], ['green', 'lime', 'mint'], ['зелен', 'зелён', 'салатов', 'мятн']],
    [[112, 120, 62], ['olive', 'khaki', 'camo'], ['оливк', 'хаки']],
    [[132, 82, 184], ['purple', 'violet', 'amethyst', 'plum'], ['фиолет', 'пурпур', 'аметист']],
    [[192, 162, 232], ['lavender', 'lilac', 'mauve'], ['сирен', 'лилов', 'лаванд']],
    [[222, 150, 40], ['amber'], ['янтар']],
    [[240, 214, 72], ['yellow', 'mustard', 'lemon'], ['жёлт', 'желт', 'горчичн', 'лимонн']],
    [[230, 214, 186], ['beige', 'cream', 'ecru', 'nude', 'tan'], ['бежев', 'кремов']],
].map(([rgb, en, ru], i) => ({ rgb, re: vocab(en, ru), name: COLOR_NAMES[i] }));

const SKIN_VOCAB = [
    [[255, 229, 216], ['porcelain', 'pale', 'fair', 'ivory', 'alabaster', 'milky', 'snow[- ]white', 'pallid'], ['бледн', 'фарфор', 'молочн', 'белоснеж', 'аристократично бледн']],
    [[252, 214, 188], ['light', 'peach', 'peachy', 'rosy', 'creamy'], ['светл', 'персиков']],
    [[214, 160, 114], ['tan', 'tanned', 'olive', 'sun[- ]?kissed', 'golden', 'warm', 'bronzed'], ['смугл', 'загорел', 'оливков', 'золотист']],
    [[186, 126, 84], ['caramel', 'honey', 'bronze', 'light[- ]brown'], ['бронз', 'карамел', 'медов']],
    [[146, 94, 62], ['brown', 'mocha', 'coffee', 'chestnut'], ['коричнев', 'кофейн']],
    [[98, 62, 42], ['dark', 'deep', 'ebony', 'black', 'chocolate'], ['тёмн', 'темн', 'черн', 'чёрн', 'шоколадн']],
].map(([rgb, en, ru], i) => ({ rgb, re: vocab(en, ru), name: SKIN_NAMES[i] }));

function colorName(rgb, list = COLOR_VOCAB) {
    if (!rgb) return '';
    let best = list[0], bd = Infinity;
    for (const v of list) { const d = dist(v.rgb, rgb); if (d < bd) { bd = d; best = v; } }
    return best.name;
}

const DARKER = vocab(['dark', 'deep', 'dusky', 'midnight'], ['тёмно', 'темно', 'глубок']);
const LIGHTER = vocab(['light', 'pale', 'pastel', 'soft', 'faded'], ['светло', 'бледно', 'пастельн']);

const HAIR_STYLES = [
    ['bald', vocab(['bald', 'shaved[- ]head', 'hairless', 'clean[- ]shaven head'], ['лыс', 'бритоголов'])],
    ['twintails', vocab(['twin[- ]?tails', 'pigtails', 'twin[- ]ponytails', 'two[- ]ponytails'], ['хвостик', 'два хвост', 'твинтейл'])],
    ['ponytail', vocab(['ponytail', 'pony[- ]tail', 'high[- ]tail'], ['хвост'])],
    ['bun', vocab(['bun', 'buns', 'topknot', 'chignon', 'updo'], ['пучок', 'пучк', 'гульк'])],
    ['slick', vocab(['slicked', 'slicked[- ]back', 'swept[- ]back', 'combed[- ]back', 'pompadour', 'undercut'], ['зализ', 'зачёсан', 'зачесан'])],
    ['spiky', vocab(['spiky', 'spiked', 'mohawk'], ['колюч', 'торчащ', 'ирокез', 'ёжик', 'ежик'])],
    ['messy', vocab(['messy', 'tousled', 'disheveled', 'dishevelled', 'unkempt', 'shaggy', 'wild', 'windswept', 'bedhead'], ['растрёп', 'растреп', 'взъерош', 'лохмат', 'небрежн'])],
    ['long', vocab(['long', 'waist[- ]length', 'hip[- ]length', 'flowing', 'braid', 'braids', 'braided', 'mane'], ['длинн', 'до пояса', 'кос[аыу]', 'косичк', 'грив'])],
    ['bob', vocab(['bob', 'shoulder[- ]length', 'chin[- ]length', 'medium[- ]length', 'pixie'], ['каре', 'до плеч', 'средней длины'])],
    ['short', vocab(['short', 'buzz', 'buzzed', 'buzz[- ]cut', 'crew[- ]cut', 'cropped', 'fade', 'military[- ]cut'], ['коротк', 'стрижк', 'бокс', 'полубокс'])],
];
const CURLY = vocab(['curly', 'curls', 'wavy', 'ringlets', 'afro', 'coily', 'frizzy', 'fluffy'], ['кудр', 'кудряв', 'волнист', 'локон', 'пушист']);

const OUTFITS = [
    ['armor', vocab(['armou?r', 'plate[- ]armou?r', 'chainmail', 'breastplate', 'cuirass', 'pauldrons?'], ['доспех', 'брон[яеюи]', 'кольчуг', 'латы'])],
    ['tux', vocab(['tuxedo', 'tux', 'bow[- ]tie'], ['смокинг', 'бабочк'])],
    ['suit', vocab(['suit', 'tailored', 'three[- ]piece', 'blazer', 'waistcoat', 'vest and tie'], ['костюм', 'пиджак', 'жилет'])],
    ['school', vocab(['school[- ]uniform', 'sailor[- ]uniform', 'seifuku', 'sailor[- ]collar'], ['школьн', 'матроск'])],
    ['uniform', vocab(['uniform', 'military', 'officer', 'police', 'cop'], ['униформ', 'мундир', 'военн'])],
    ['kimono', vocab(['kimono', 'yukata', 'hakama', 'hanbok', 'qipao', 'cheongsam'], ['кимоно', 'юката', 'ципао'])],
    ['robe', vocab(['robes?', 'cloak', 'cape', 'mantle', 'cassock', 'habit', 'tunic'], ['мант', 'плащ', 'ряс', 'балахон', 'туник'])],
    ['dress', vocab(['dress', 'gown', 'sundress', 'frock', 'maid outfit', 'lingerie'], ['плать', 'сарафан'])],
    ['skirt', vocab(['skirt', 'miniskirt'], ['юбк'])],
    ['hoodie', vocab(['hoodie', 'hooded sweatshirt', 'sweatshirt', 'tracksuit'], ['худи', 'толстовк', 'спортивн'])],
    ['jacket', vocab(['jacket', 'leather jacket', 'bomber', 'coat', 'trench[- ]?coat', 'overcoat', 'parka', 'cardigan'], ['куртк', 'кожанк', 'пальто', 'тренч', 'кардиган', 'бомбер'])],
    ['tank', vocab(['tank[- ]top', 'wife[- ]?beater', 'sleeveless', 'crop[- ]top', 'bikini'], ['майк', 'топ(?![а-яё])', 'безрукав'])],
    ['tshirt', vocab(['t-?shirts?', 'tee', 'tees', 'polo'], ['футболк'])],
    ['casual', vocab(['shirt', 'blouse', 'sweater', 'jumper', 'turtleneck', 'jeans', 'trousers', 'pants', 'casual'], ['рубашк', 'блузк', 'свитер', 'водолазк', 'джинс', 'брюк', 'штан'])],
];

const GARMENT_ROLES = {
    tie: vocab(['tie', 'necktie', 'bow[- ]tie', 'ribbon tie', 'cravat'], ['галстук', 'бабочк']),
    shirt: vocab(['shirt', 'blouse', 'button[- ]up', 'button[- ]down', 't-?shirt', 'tee', 'turtleneck'], ['рубашк', 'рубах', 'блузк', 'футболк', 'водолазк']),
    pants: vocab(['pants', 'trousers', 'jeans', 'slacks', 'leggings', 'shorts'], ['брюк', 'штан', 'джинс', 'шорт', 'леггинс']),
    hat: vocab(['hat', 'fedora', 'cap', 'beanie', 'beret', 'bowler'], ['шляп', 'кепк', 'шапк', 'берет', 'котелок']),
};

const FEATURES = [
    ['tattoos', vocab(['tattoos?', 'tattooed', 'inked', 'ink[- ]covered', 'sleeve tattoo'], ['тату', 'татуир', 'наколк'])],
    ['glasses', vocab(['glasses', 'spectacles', 'eyeglasses', 'specs', 'monocle', 'sunglasses'], ['очк', 'очки', 'монокл'])],
    ['beard', vocab(['beard', 'bearded', 'goatee', 'mustache', 'moustache', 'sideburns'], ['бород', 'усы', 'усам', 'бакенбард'])],
    ['stubble', vocab(['stubble', 'stubbled', 'five[- ]o.?clock shadow', 'unshaven'], ['щетин', 'небрит'])],
    ['scar', vocab(['scars?', 'scarred'], ['шрам', 'рубец'])],
    ['freckles', vocab(['freckles', 'freckled'], ['веснушк', 'веснушчат'])],
    ['earrings', vocab(['earrings?', 'piercings?', 'pierced', 'nose ring', 'lip ring'], ['серьг', 'серёжк', 'сережк', 'пирсинг', 'проколот'])],
    ['eyepatch', vocab(['eye[- ]?patch'], ['повязк[а-яё]* на глаз', 'наглазник'])],
    ['catEars', vocab(['cat[- ]ears', 'kitty ears', 'neko', 'nekomimi', 'catgirl', 'catboy', 'cat[- ]girl', 'cat[- ]boy', 'feline ears', 'wolf ears', 'dog ears', 'bunny ears', 'kemonomimi', 'werewolf', 'wolf[- ]boy', 'wolf[- ]girl'], ['кошачь', 'ушк', 'неко', 'кошкодевоч', 'волчь', 'оборот'])],
    ['foxEars', vocab(['fox ears', 'kitsune', 'fox[- ]girl', 'fox[- ]boy', 'vulpine'], ['лисьи', 'кицунэ', 'кицуне', 'лисиц'])],
    ['horns', vocab(['horns?', 'horned', 'demon', 'demonic', 'devil', 'succubus', 'incubus', 'oni', 'tiefling', 'dragon[- ]?(?:girl|boy|kin)'], ['рог', 'рожк', 'демон', 'дьявол', 'суккуб', 'инкуб', 'бес'])],
    ['elfEars', vocab(['elf', 'elven', 'elvish', 'pointed ears', 'pointy ears', 'half[- ]elf', 'drow', 'fae', 'faerie', 'fairy'], ['эльф', 'остроух', 'заострённ[а-яё]* уш', 'фея', 'фейри'])],
    ['halo', vocab(['halo', 'angelic being', 'an angel', 'seraph', 'cherub', 'fallen angel'], ['нимб', 'ангел', 'серафим'])],
    ['wings', vocab(['wings', 'winged', 'feathered wings', 'bat wings'], ['крыль', 'крылат'])],
    ['tail', vocab(['tail', 'tailed'], ['хвостат', 'хвостом'])],
    ['crown', vocab(['crown', 'crowned', 'tiara', 'diadem', 'circlet'], ['корон', 'диадем'])],
    ['headphones', vocab(['headphones', 'headset', 'earphones'], ['наушник'])],
    ['mask', vocab(['face[- ]?mask', 'surgical mask', 'bandana over', 'mouth mask', 'gas mask', 'balaclava'], ['маск[а-яё]* на лице', 'балаклав', 'респиратор'])],
    ['necklace', vocab(['necklace', 'chain', 'chains', 'choker', 'pendant', 'locket', 'amulet'], ['ожерел', 'цепочк', 'цепь', 'чокер', 'кулон', 'медальон', 'амулет'])],
    ['bow', vocab(['hair[- ]?bows?', 'ribbons?', 'hair[- ]ribbons?', 'bow in (?:her|his) hair', 'hairpins?', 'hair[- ]clips?'], ['бант', 'лент[аыу] в волос', 'заколк'])],
    ['fangs', vocab(['fangs', 'vampire', 'vampiric', 'sharp teeth'], ['клык', 'вампир'])],
];

const MALE = vocab(['male', 'man', 'boy', 'guy', 'catboy', 'foxboy', 'wolfboy', 'gentleman', 'husband', 'boyfriend', 'father', 'dad', 'son', 'brother', 'king', 'prince', 'lord', 'mr', 'he', 'him', 'his', 'himself'],
    ['мужчин', 'мужск', 'парен', 'парн', 'юнош', 'мальчик', 'мальчишк', 'муж(?![а-яё])', 'отец', 'сын', 'брат', 'король', 'принц', 'господин', 'он(?![а-яё])', 'его(?![а-яё])', 'ему(?![а-яё])']);
const FEMALE = vocab(['female', 'woman', 'girl', 'lady', 'catgirl', 'foxgirl', 'wolfgirl', 'maid', 'wife', 'girlfriend', 'mother', 'mom', 'daughter', 'sister', 'queen', 'princess', 'mrs', 'ms', 'miss', 'she', 'her', 'hers', 'herself'],
    ['женщин', 'женск', 'девушк', 'девочк', 'девчонк', 'жена', 'мать', 'мама', 'дочь', 'сестр', 'королев', 'принцесс', 'госпож', 'она(?![а-яё])', 'её(?![а-яё])', 'ее(?![а-яё])', 'ей(?![а-яё])']);

const PERSONALITY = [
    ['energetic', vocab(['cheerful', 'bubbly', 'energetic', 'playful', 'hyper', 'hyperactive', 'joyful', 'optimistic', 'enthusiastic', 'excitable', 'lively', 'sunny'], ['весел', 'весёл', 'жизнерадост', 'энергичн', 'игрив', 'бодр', 'неугомонн', 'позитивн'])],
    ['shy', vocab(['shy', 'timid', 'introverted', 'introvert', 'awkward', 'nervous', 'bashful', 'anxious', 'meek', 'quiet'], ['застенчив', 'робк', 'стеснительн', 'скромн', 'тих(?:ий|ая)', 'неуверенн', 'интроверт'])],
    ['cold', vocab(['cold', 'stoic', 'aloof', 'reserved', 'distant', 'calm', 'serious', 'indifferent', 'emotionless', 'composed', 'detached', 'icy', 'kuudere'], ['холодн', 'сдержанн', 'серьёзн', 'серьезн', 'спокойн', 'равнодушн', 'отстранённ', 'отстраненн', 'безэмоциональн'])],
    ['cocky', vocab(['arrogant', 'cocky', 'confident', 'smug', 'proud', 'narcissistic', 'vain', 'self[- ]assured', 'egotistical', 'conceited', 'dominant', 'cheeky'], ['высокомерн', 'самоуверенн', 'дерзк', 'нагл', 'надменн', 'самовлюблённ', 'самовлюбленн', 'горд', 'доминант'])],
    ['tough', vocab(['aggressive', 'violent', 'dangerous', 'ruthless', 'brutal', 'criminal', 'gang', 'gangster', 'mafia', 'mobster', 'syndicate', 'intimidating', 'menacing', 'cruel', 'merciless', 'hot[- ]headed', 'feral', 'savage', 'thug', 'cartel', 'yakuza'], ['жесток', 'агрессивн', 'опасн', 'бандит', 'мафи', 'преступн', 'беспощадн', 'вспыльчив', 'свиреп', 'банд'])],
    ['flirty', vocab(['flirt', 'flirty', 'flirtatious', 'seductive', 'charming', 'charismatic', 'teasing', 'playboy', 'casanova', 'sultry', 'romantic', 'lustful'], ['флирт', 'соблазн', 'обаятельн', 'харизматичн', 'кокетлив', 'романтичн', 'страстн'])],
    ['sweet', vocab(['kind', 'caring', 'gentle', 'sweet', 'warm[- ]hearted', 'nurturing', 'protective', 'loving', 'affectionate', 'compassionate', 'soft[- ]hearted', 'motherly', 'loyal'], ['добр', 'заботлив', 'нежн', 'ласков', 'тёпл', 'тепл', 'любящ', 'верн', 'чутк'])],
    ['sarcastic', vocab(['sarcastic', 'grumpy', 'rude', 'cynical', 'blunt', 'tsundere', 'snarky', 'sassy', 'irritable', 'moody', 'bratty', 'stubborn'], ['саркастичн', 'ворчлив', 'груб', 'циничн', 'язвительн', 'цундере', 'упрям', 'капризн', 'раздражительн'])],
    ['lazy', vocab(['lazy', 'sleepy', 'lethargic', 'laid[- ]back', 'chill', 'unmotivated', 'tired'], ['ленив', 'сонн', 'вял', 'расслабленн'])],
    ['smart', vocab(['smart', 'intelligent', 'genius', 'nerd', 'nerdy', 'bookish', 'scholar', 'scientist', 'analytical', 'clever', 'wise', 'studious'], ['умн', 'гениальн', 'ботан', 'учён', 'учен', 'интеллект', 'мудр', 'начитанн'])],
    ['chaotic', vocab(['chaotic', 'mischievous', 'prankster', 'crazy', 'unhinged', 'yandere', 'unpredictable', 'impulsive', 'wild', 'insane', 'trickster', 'gremlin'], ['хаотичн', 'озорн', 'безумн', 'чокнут', 'непредсказуем', 'импульсивн', 'шал', 'яндере'])],
];

const FIELD_LABELS = {
    hair: 'hair(?:\\s*(?:color|colour|style|cut))?|волосы|цвет волос|причёска|прическа',
    eyes: 'eyes?(?:\\s*(?:color|colour))?|глаза|цвет глаз',
    skin: 'skin(?:\\s*(?:tone|color|colour))?|complexion|кожа|цвет кожи',
    clothes: 'clothing|clothes|outfit|attire|wardrobe|fashion|style|dress(?:es)?|wears?|wearing|usual(?:ly)? wears|одежда|наряд|стиль|гардероб|одет[ао]?',
    gender: 'gender|sex|пол',
    species: 'species|race|раса|вид',
    personality: 'personality|traits?|temperament|demeanou?r|характер|личность|черты характера|черты',
};
const NAME_LINE = /(?:^|\n)[ \t\-*•>#]*(?:full\s+name|name|имя|полное имя)\s*[:=]\s*([^\n]+)/gi;

function findAll(re, text) {
    const g = new RegExp(re.source, 'gi');
    const out = [];
    let m;
    while ((m = g.exec(text))) { out.push(m); if (m[0].length === 0) g.lastIndex++; }
    return out;
}

function countMatches(re, text) {
    return findAll(re, text).length;
}

function firstColor(text, vocabList = COLOR_VOCAB) {
    if (!text) return null;
    let best = null;
    for (const v of vocabList) {
        const m = v.re.exec(text);
        if (m && (!best || m.index < best.index)) best = { index: m.index, rgb: v.rgb, word: m[0] };
    }
    if (!best) return null;
    const before = text.slice(Math.max(0, best.index - 12), best.index + best.word.length);
    let rgb = best.rgb;
    if (DARKER.test(before) && !/dark|тёмно|темно/i.test(best.word)) rgb = shade(rgb, -0.3);
    else if (LIGHTER.test(before) && !/light|светло/i.test(best.word)) rgb = shade(rgb, 0.3);
    return rgb;
}

function fieldValues(text, label) {
    const out = [];
    const lineRe = new RegExp(`(?:^|\\n)[ \\t\\-*•>#\\[(]*(?:${label})\\s*[:=—–]\\s*([^\\n]+)`, 'gi');
    let m;
    while ((m = lineRe.exec(text))) out.push(m[1]);
    const wppRe = new RegExp(`${LB}(?:${label})\\s*[(\\[{]([^)\\]}]{1,300})[)\\]}]`, 'gi');
    while ((m = wppRe.exec(text))) out.push(m[1]);
    return out;
}

function sentencesWith(text, re) {
    return text.split(/(?<=[.!?;\n])\s+/).filter(s => re.test(s));
}

function focusOnCharacter(text, name) {
    if (!text) return '';
    const heads = findAll(NAME_LINE, text);
    if (heads.length < 2 || !name) return text;
    const first = name.toLowerCase();
    const sections = heads.map((m, i) => ({ value: m[1].toLowerCase(), text: text.slice(m.index, heads[i + 1] ? heads[i + 1].index : text.length) }));
    const mine = sections.filter(s => s.value.includes(first));
    if (!mine.length) return text;
    return text.slice(0, heads[0].index) + '\n' + mine.map(s => s.text).join('\n');
}

function garmentColor(text, roleRe) {
    for (const m of findAll(roleRe, text)) {
        const window = text.slice(Math.max(0, m.index - 28), m.index);
        const clause = window.split(/[,.;:\n(+"]|\band\b|\bи\b/).pop();
        const c = firstColor(clause);
        if (c) return c;
        const after = text.slice(m.index + m[0].length, m.index + m[0].length + 22).split(/[,.;\n]/)[0];
        const c2 = /^\s*(?:in|of|—|-|цвета)\s/i.test(after) ? firstColor(after) : null;
        if (c2) return c2;
    }
    return null;
}

function parseCharacter(sources, name) {
    const first = (name || '').trim().split(/\s+/)[0] || '';
    const cardText = sources.filter(s => s.src !== 'lore').map(s => s.text).join('\n');
    const loreText = sources.filter(s => s.src === 'lore').map(s => s.text).join('\n');
    const personalityText = sources.filter(s => s.src === 'personality').map(s => s.text).join('\n');
    const text = (focusOnCharacter(cardText, first) + '\n' + focusOnCharacter(loreText, first))
        .replace(/\{\{char\}\}|<BOT>/gi, first || 'char');
    const t = { gender: null, hairColor: null, hairStyle: null, curly: false, eyes: null, skin: null, outfit: null, clothesColor: null, shirtColor: null, tieColor: null, pantsColor: null, hatColor: null, hat: null, features: [], traits: [] };
    if (!text.trim()) return t;

    const genderField = fieldValues(text, FIELD_LABELS.gender).join(' ');
    if (genderField) {
        if (/(?<![a-zа-яё])(?:fe|wo)|female|woman|girl|жен|дев/i.test(genderField)) t.gender = 'female';
        else if (/male|man|boy|муж|пар/i.test(genderField)) t.gender = 'male';
    }
    if (!t.gender) {
        const m = countMatches(MALE, text), f = countMatches(FEMALE, text);
        if (m + f >= 1) t.gender = m > f * 1.3 ? 'male' : f > m * 1.3 ? 'female' : null;
    }

    const hairText = [...fieldValues(text, FIELD_LABELS.hair), ...sentencesWith(text, /hair|волос|\blocks\b|strands|кудр|причёск|прическ|ponytail|twin[- ]?tails|pigtails|\bbraids?\b|\bbuns?\b|\bbangs\b|\bcurls\b|хвост|кос[аыу]|косич|пучок|чёлк|челк/i)].join('. ');
    t.hairColor = firstColor(hairText);
    for (const [style, re] of HAIR_STYLES) if (re.test(hairText)) { t.hairStyle = style; break; }
    t.curly = CURLY.test(hairText);
    if (!t.hairStyle && HAIR_STYLES[0][1].test(text)) t.hairStyle = 'bald';

    const eyesText = [...fieldValues(text, FIELD_LABELS.eyes), ...sentencesWith(text, /\beyes?\b|глаз|irises|gaze|взгляд/i)].join('. ');
    const eyesNear = findAll(/(?:\b[\w-]+\s+){0,2}eyes?\b|глаз[а-яё]*(?:\s+[а-яё-]+){0,2}|(?:[а-яё-]+\s+){0,2}глаз/gi, eyesText).map(m => m[0]).join(' ');
    t.eyes = firstColor(eyesNear) || firstColor(fieldValues(text, FIELD_LABELS.eyes).join(' '));

    const skinText = [...fieldValues(text, FIELD_LABELS.skin), ...sentencesWith(text, /\bskin\b|complexion|кож[аеиуй]/i)].join('. ');
    t.skin = firstColor(skinText, SKIN_VOCAB) || (/(?:blue|green|gr[ae]y|purple|red)\s+skin|(?:син|зелён|зелен|сер|фиолет|красн)[а-яё]*\s+кож/i.test(skinText) ? firstColor(skinText) : null);

    const clothesText = [...fieldValues(text, FIELD_LABELS.clothes), ...sentencesWith(text, /\bwear|wearing|dressed|outfit|clothes|clothing|attire|suit\b|одет|носит|одежд|наряд|костюм/i)].join('. ');
    const clothesSearch = clothesText || text;
    for (const [type, re] of OUTFITS) if (re.test(clothesSearch)) { t.outfit = type; break; }
    if (t.outfit === 'suit' && /bow[- ]tie|бабочк/i.test(clothesSearch)) t.outfit = 'tux';
    if (t.outfit === 'suit' && !GARMENT_ROLES.tie.test(clothesSearch)) t.outfit = 'jacket';
    if (t.outfit) {
        const main = OUTFITS.find(o => o[0] === t.outfit)?.[1];
        t.clothesColor = main ? garmentColor(clothesSearch, main) : null;
        if (!t.clothesColor && clothesText) t.clothesColor = firstColor(clothesText.replace(GARMENT_ROLES.shirt, '').replace(GARMENT_ROLES.tie, ''));
    }
    t.shirtColor = garmentColor(clothesSearch, GARMENT_ROLES.shirt);
    t.tieColor = garmentColor(clothesSearch, GARMENT_ROLES.tie);
    t.pantsColor = garmentColor(clothesSearch, GARMENT_ROLES.pants) || (/jeans|джинс/i.test(clothesSearch) ? [62, 84, 132] : null);
    if (GARMENT_ROLES.hat.test(text)) {
        t.hat = /cap|кепк|бейсболк/i.test(text) ? 'cap' : /beanie|шапк/i.test(text) ? 'beanie' : 'fedora';
        t.hatColor = garmentColor(text, GARMENT_ROLES.hat);
    }

    for (const [feature, re] of FEATURES) if (re.test(text)) t.features.push(feature);
    if (t.features.includes('foxEars')) { t.features = t.features.filter(f => f !== 'catEars'); if (!t.features.includes('tail')) t.features.push('tail'); }
    if (t.features.includes('halo') && /angel|ангел/i.test(text) && !t.features.includes('wings')) t.features.push('wings');
    if (t.gender === 'male') t.features = t.features.filter(f => f !== 'bow');

    const persText = [personalityText, ...fieldValues(text, FIELD_LABELS.personality), text].join('\n');
    const scores = PERSONALITY.map(([trait, re]) => [trait, countMatches(re, personalityText) * 2 + countMatches(re, persText)]).filter(([, n]) => n > 0);
    scores.sort((a, b) => b[1] - a[1]);
    t.traits = scores.slice(0, 3).map(([trait]) => trait);
    return t;
}

async function gatherCharacterSources(ctx, ch) {
    const sources = [];
    if (!ch) return sources;
    const d = ch.data || {};
    const push = (src, text) => { if (text && String(text).trim()) sources.push({ src, text: String(text) }); };
    push('description', ch.description || d.description);
    push('personality', ch.personality || d.personality);
    push('description', d.extensions?.depth_prompt?.prompt);
    const first = (ch.name || '').trim().split(/\s+/)[0].toLowerCase();
    const entries = [];
    if (Array.isArray(d.character_book?.entries)) entries.push(...d.character_book.entries);
    const books = new Set();
    if (d.extensions?.world) books.add(d.extensions.world);
    const chatBook = ctx.chatMetadata?.world_info;
    if (chatBook) books.add(chatBook);
    for (const book of books) {
        try {
            const data = await ctx.loadWorldInfo?.(book);
            if (data?.entries) entries.push(...Object.values(data.entries));
        } catch (e) {
            console.warn('[Pixel Buddy] could not read lorebook', book, e);
        }
    }
    for (const e of entries) {
        if (!e || e.disable || e.enabled === false) continue;
        const keys = [...(e.key || e.keys || []), e.comment || '', e.name || ''].join(' ').toLowerCase();
        const content = String(e.content || '');
        const aboutChar = first && (keys.includes(first) || content.toLowerCase().includes(first));
        const aboutLooks = /appearance|look|outfit|clothes|внешн|одежд|облик/i.test(keys);
        if (aboutChar || (aboutLooks && entries.length <= 12)) push('lore', content);
    }
    return sources;
}

/* ------------------------------------------------------------------ */
/* Look: avatar colors + card traits + manual overrides                */
/* ------------------------------------------------------------------ */

const DEFAULT_PALETTE = {
    hair: [255, 158, 199],
    skin: [255, 224, 196],
    clothes: [156, 132, 232],
    accent: [255, 214, 92],
    eye: [70, 52, 110],
    longHair: false,
};

const OUTFIT_NAMES = {
    casual: 'повседневная', tshirt: 'футболка', tank: 'майка', suit: 'костюм с галстуком', jacket: 'пиджак/куртка',
    tux: 'смокинг', hoodie: 'худи', dress: 'платье', skirt: 'юбка', school: 'школьная форма', uniform: 'униформа',
    armor: 'доспехи', kimono: 'кимоно', robe: 'мантия/плащ',
};
const HAIR_NAMES = {
    short: 'короткие', messy: 'растрёпанные', spiky: 'торчком', slick: 'зачёсанные назад', bald: 'лысый',
    bob: 'каре', long: 'длинные', ponytail: 'хвост', twintails: 'два хвостика', bun: 'пучок',
};
const FEATURE_NAMES = {
    tattoos: 'татуировки', glasses: 'очки', beard: 'борода', stubble: 'щетина', scar: 'шрам', freckles: 'веснушки',
    earrings: 'серьги', eyepatch: 'повязка на глаз', catEars: 'звериные ушки', foxEars: 'лисьи ушки', horns: 'рожки',
    elfEars: 'эльфийские уши', halo: 'нимб', wings: 'крылья', tail: 'хвост', crown: 'корона', headphones: 'наушники',
    mask: 'маска', necklace: 'цепочка', bow: 'бантик', fangs: 'клыки', hat: 'шляпа',
};
const TRAIT_NAMES = {
    energetic: 'весёлый', shy: 'застенчивый', cold: 'холодный', cocky: 'дерзкий', tough: 'опасный', flirty: 'флиртующий',
    sweet: 'заботливый', sarcastic: 'язвительный', lazy: 'ленивый', smart: 'умный', chaotic: 'хаотичный',
};

function resolveLook(avatar, traits, overrides = {}, photoFirst = false) {
    const a = avatar || DEFAULT_PALETTE;
    const t = traits || {};
    const o = overrides || {};
    const fromHex = (h) => (typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : null);
    const gender = o.gender || t.gender || null;
    let hairStyle = o.hairStyle || t.hairStyle;
    if (!hairStyle) hairStyle = gender === 'male' ? 'short' : (a.longHair ? 'long' : 'bob');
    if (gender === 'male' && hairStyle === 'bob' && !o.hairStyle && t.hairStyle !== 'bob') hairStyle = 'short';
    let outfit = o.outfit || t.outfit || 'casual';
    if (gender === 'male' && (outfit === 'dress' || outfit === 'skirt') && !o.outfit) outfit = 'casual';
    const features = new Set(o.features || t.features || []);
    if (!o.features) {
        if (t.hat) features.add('hat');
        if (gender === 'female' && !features.size) features.add('bow');
    }
    const hair = fromHex(o.hair) || (photoFirst ? a.hair : t.hairColor || a.hair);
    const skin = fromHex(o.skin) || (photoFirst ? a.skin : t.skin || a.skin);
    const eye = fromHex(o.eye) || (photoFirst ? a.eye : t.eyes || a.eye);
    const clothes = fromHex(o.clothes) || (photoFirst ? a.clothes : t.clothesColor || a.clothes);
    let shirt = fromHex(o.shirt) || t.shirtColor;
    if (!shirt) shirt = ['suit', 'jacket', 'tux', 'school', 'uniform'].includes(outfit) ? [242, 242, 238] : shade(clothes, 0.35);
    const accent = fromHex(o.accent) || t.tieColor || a.accent;
    let pants = t.pantsColor || (['suit', 'jacket', 'tux', 'uniform'].includes(outfit) ? clothes : null);
    const skirted = outfit === 'dress' || outfit === 'skirt' || (outfit === 'school' && gender !== 'male');
    const legs = skirted ? shade(skin, -0.05) : (pants || shade(clothes, -0.4));
    return {
        gender, hairStyle, curly: o.curly ?? !!t.curly, outfit, features: [...features],
        hair, skin, eye, clothes, shirt, accent, legs,
        hatColor: t.hatColor || shade(clothes, -0.35),
        hat: t.hat || 'fedora',
        mosaic: a.mosaic,
        traits: t.traits || [],
    };
}

function describeTraits(t, hasText) {
    if (!hasText) return 'В карточке нет описания — внешность взята только из картинки.';
    const parts = [];
    const paren = (label, items) => { const list = items.filter(Boolean); if (list.length) parts.push(`${label} (${list.join(', ')})`); };
    if (t.gender) parts.push(t.gender === 'male' ? 'парень' : 'девушка');
    paren('волосы', [colorName(t.hairColor), t.hairStyle && HAIR_NAMES[t.hairStyle]]);
    paren('глаза', [colorName(t.eyes)]);
    paren('кожа', [colorName(t.skin, SKIN_VOCAB)]);
    if (t.outfit) paren(OUTFIT_NAMES[t.outfit] || t.outfit, [colorName(t.clothesColor) || ' ']);
    paren('рубашка', [colorName(t.shirtColor)]);
    paren('галстук', [colorName(t.tieColor)]);
    for (const f of t.features || []) parts.push(FEATURE_NAMES[f] || f);
    if (t.hat) parts.push(FEATURE_NAMES.hat);
    const traits = (t.traits || []).map(x => TRAIT_NAMES[x] || x);
    let out = parts.length ? `Нашёл в карточке и лорбуке: ${parts.join(', ').replace(/ \( \)/g, '')}.` : 'В описании не нашёл примет внешности.';
    if (traits.length) out += ` Характер: ${traits.join(', ')}.`;
    return out;
}

function buildPalette(look) {
    const outline = mix(shade(look.hair, -0.65), [29, 20, 38], 0.5);
    const ink = mix(shade(look.skin, -0.65), [36, 52, 72], 0.45);
    const darkHorns = look.features.includes('horns') && !look.features.includes('halo');
    return {
        O: hex(outline),
        H: hex(look.hair),
        h: hex(shade(look.hair, -0.22)),
        L: hex(shade(look.hair, 0.3)),
        S: hex(look.skin),
        s: hex(shade(look.skin, -0.14)),
        E: hex(look.eye),
        W: '#ffffff',
        B: hex(mix(look.skin, [255, 105, 140], 0.45)),
        M: hex(mix(shade(look.skin, -0.55), [120, 30, 50], 0.5)),
        m: '#d9536b',
        C: hex(look.clothes),
        c: hex(shade(look.clothes, -0.22)),
        D: hex(look.shirt),
        d: hex(shade(look.shirt, -0.18)),
        T: hex(look.accent),
        A: hex(look.accent),
        P: hex(look.legs),
        K: hex(look.outfit === 'suit' || look.outfit === 'tux' ? [30, 28, 34] : mix(shade(look.accent, -0.35), [48, 36, 58], 0.4)),
        X: hex(ink),
        x: hex(mix(look.skin, ink, 0.4)),
        Y: '#f0c850',
        G: '#2a2430',
        R: hex(mix(shade(look.skin, -0.3), [190, 70, 80], 0.45)),
        N: darkHorns ? '#3a2c3e' : '#ece3cf',
        Q: hex(look.hatColor),
        q: hex(shade(look.hatColor, -0.25)),
        V: darkHorns ? '#3d2f48' : '#f4f2fa',
    };
}

/* ------------------------------------------------------------------ */
/* Sprite composer                                                     */
/* ------------------------------------------------------------------ */

function composeGrid(look, pose) {
    const grid = Array.from({ length: H }, () => new Array(W).fill('.'));
    const feats = new Set(look.features || []);
    const bob = pose.bob || 0;
    const hy = HEAD_Y + bob;
    const put = (rows, ox, oy) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== '.' && grid[y + oy] && x + ox >= 0 && x + ox < W) grid[y + oy][x + ox] = ch;
    }));
    const overlay = (points, outline = true) => {
        const placed = [];
        for (const [x, y, ch] of points) {
            if (y < 0 || y >= H || x < 0 || x >= W) continue;
            grid[y][x] = ch;
            placed.push([x, y]);
        }
        if (!outline) return;
        for (const [x, y] of placed) {
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nx = x + dx, ny = y + dy;
                if (ny >= 0 && ny < H && nx >= 0 && nx < W && grid[ny][nx] === '.') grid[ny][nx] = 'O';
            }
        }
    };
    const mirrorX = (pts) => pts.map(([x, y, ch]) => [W - 1 - x, y, ch]);
    const headPts = (pts) => pts.map(([x, y, ch]) => [X0 + x, hy + y, ch]);
    const both = (pts) => [...pts, ...mirrorX(pts)];
    const bothH = (pts) => [...pts, ...pts.map(([x, y, ch]) => [19 - x, y, ch])];

    if (feats.has('wings')) {
        const wing = [[3, BODY_Y - 2], [2, BODY_Y - 2], [1, BODY_Y - 1], [2, BODY_Y - 1], [3, BODY_Y - 1], [0, BODY_Y], [1, BODY_Y], [2, BODY_Y], [3, BODY_Y], [1, BODY_Y + 1], [2, BODY_Y + 1], [3, BODY_Y + 1], [2, BODY_Y + 2], [3, BODY_Y + 2]].map(([x, y]) => [x, y, 'V']);
        overlay(both(wing));
    }
    if (feats.has('tail')) {
        overlay([[X0 + 15, BODY_Y + 5, 'H'], [X0 + 16, BODY_Y + 5, 'H'], [X0 + 17, BODY_Y + 4, 'H'], [X0 + 18, BODY_Y + 3, 'H'], [X0 + 18, BODY_Y + 2, 'H'], [X0 + 19, BODY_Y + 1, feats.has('foxEars') ? 'W' : 'H']]);
    }
    if (look.hairStyle === 'ponytail') {
        overlay(headPts([[18, 2, 'H'], [19, 3, 'H'], [19, 4, 'h'], [20, 5, 'H'], [20, 6, 'h'], [20, 7, 'H'], [20, 8, 'h'], [19, 9, 'H'], [19, 10, 'h']]));
    }
    if (look.hairStyle === 'twintails') {
        overlay(headPts([[0, 4, 'H'], [-1, 5, 'H'], [-1, 6, 'h'], [-1, 7, 'H'], [-1, 8, 'h'], [-1, 9, 'H'], [0, 10, 'h'], [0, 11, 'H'], [0, 12, 'h']]).flatMap(p => [p, [W - 1 - p[0], p[1], p[2]]]));
    }

    const outfit = TORSOS[look.outfit] ? look.outfit : 'casual';
    put(TORSOS[outfit], X0, BODY_Y);
    put(LEGS[pose.legs] || LEGS.stand, X0, BODY_Y + 6);
    put(HEADS[look.hairStyle] || HEADS.bob, X0, hy);

    if (look.hairStyle === 'twintails') {
        overlay(headPts([[1, 3, 'A'], [18, 3, 'A']]), false);
    }
    if (look.hairStyle === 'ponytail') overlay(headPts([[18, 3, 'A']]), false);
    if (look.hairStyle === 'spiky') {
        overlay(headPts([[4, 0, 'H'], [5, 0, 'H'], [3, -1, 'H'], [14, 0, 'H'], [15, 0, 'H'], [16, -1, 'H'], [9, -1, 'H'], [10, -1, 'H'], [10, -2, 'H'], [7, -1, 'H'], [6, -2, 'H'], [12, -1, 'H'], [13, -2, 'H']]));
        overlay(headPts([[6, 0, 'H'], [7, 0, 'H'], [9, 0, 'H'], [10, 0, 'H'], [12, 0, 'H'], [13, 0, 'H'], [4, 1, 'H'], [5, 1, 'H'], [14, 1, 'H'], [15, 1, 'H']]), false);
    }
    if (look.hairStyle === 'messy') {
        overlay(headPts([[10, -1, 'H'], [11, -2, 'H']]));
        overlay(headPts([[10, 0, 'H']]), false);
    }
    if (look.hairStyle === 'bun') {
        overlay(headPts([[8, -1, 'H'], [9, -1, 'H'], [10, -1, 'H'], [11, -1, 'H'], [8, -2, 'H'], [9, -2, 'L'], [10, -2, 'H'], [11, -2, 'H'], [9, -3, 'H'], [10, -3, 'H']]));
    }
    if (look.hairStyle === 'long' || (look.curly && look.hairStyle !== 'bald' && look.hairStyle !== 'short' && look.hairStyle !== 'slick')) {
        const lock = [];
        const bottom = look.hairStyle === 'long' ? BODY_Y + 3 : hy + 12;
        for (let y = hy + 8; y <= bottom; y++) lock.push([X0 + 1, y, 'H'], [X0, y, y % 2 ? 'h' : 'H']);
        overlay(both(lock));
    }
    if (look.curly && (look.hairStyle === 'short' || look.hairStyle === 'messy')) {
        overlay(headPts(bothH([[0, 4, 'H'], [0, 5, 'h'], [0, 6, 'H'], [0, 7, 'h']])));
    }

    if (feats.has('catEars') || feats.has('foxEars')) {
        const ear = feats.has('foxEars')
            ? [[3, -3, 'H'], [3, -2, 'H'], [4, -2, 'B'], [3, -1, 'H'], [4, -1, 'B'], [5, -1, 'H'], [4, 0, 'H'], [5, 0, 'H']]
            : [[3, -2, 'H'], [3, -1, 'H'], [4, -1, 'B'], [4, 0, 'H'], [5, 0, 'H']];
        overlay(headPts(ear).flatMap(p => [p, [W - 1 - p[0], p[1], p[2]]]));
    }
    if (feats.has('horns')) overlay(headPts(bothH([[4, -1, 'N'], [3, -2, 'N'], [5, 0, 'N'], [4, 0, 'N']])));
    if (feats.has('elfEars')) overlay(headPts(bothH([[0, 9, 'S'], [-1, 8, 'S'], [0, 8, 'S']])));
    if (feats.has('hat')) {
        const pts = [];
        if (look.hat === 'cap') {
            for (let y = -1; y <= 3; y++) for (let x = 3; x <= 16; x++) if (!(y === -1 && (x < 6 || x > 13))) pts.push([x, y, y === 3 ? 'q' : 'Q']);
            for (let x = 12; x <= 20; x++) pts.push([x, 4, 'q']);
        } else if (look.hat === 'beanie') {
            for (let y = -1; y <= 4; y++) for (let x = 2; x <= 17; x++) if (!(y === -1 && (x < 6 || x > 13))) pts.push([x, y, y >= 3 ? 'q' : 'Q']);
        } else {
            for (let y = -2; y <= 2; y++) for (let x = 4; x <= 15; x++) pts.push([x, y, y === 2 ? 'A' : 'Q']);
            for (let x = 0; x <= 19; x++) pts.push([x, 3, 'q']);
        }
        overlay(headPts(pts));
    }
    if (feats.has('crown')) overlay(headPts([[6, -1, 'Y'], [7, -1, 'Y'], [8, -1, 'Y'], [9, -1, 'Y'], [10, -1, 'Y'], [11, -1, 'Y'], [12, -1, 'Y'], [13, -1, 'Y'], [6, -2, 'Y'], [9, -2, 'Y'], [10, -2, 'Y'], [13, -2, 'Y'], [9, -3, 'Y'], [10, -3, 'Y']]));
    if (feats.has('halo')) overlay(headPts([[6, -3, 'Y'], [7, -3, 'Y'], [8, -3, 'Y'], [9, -3, 'Y'], [10, -3, 'Y'], [11, -3, 'Y'], [12, -3, 'Y'], [13, -3, 'Y']]), false);
    if (feats.has('headphones')) {
        overlay(headPts([[4, -1, 'G'], [5, -1, 'G'], [14, -1, 'G'], [15, -1, 'G'], [6, -2, 'G'], [7, -2, 'G'], [8, -2, 'G'], [9, -2, 'G'], [10, -2, 'G'], [11, -2, 'G'], [12, -2, 'G'], [13, -2, 'G']]), false);
        overlay(headPts(bothH([[0, 8, 'A'], [0, 9, 'A'], [0, 10, 'A']])));
    }
    if (feats.has('bow') && !feats.has('hat')) {
        overlay(headPts([[13, 1, 'A'], [14, 1, 'A'], [15, 0, 'A'], [15, 2, 'A'], [16, 1, 'A']]));
    }
    if (feats.has('necklace') && !['suit', 'tux', 'school'].includes(outfit)) {
        overlay([[X0 + 7, BODY_Y + 1, 'Y'], [X0 + 8, BODY_Y + 2, 'Y'], [X0 + 9, BODY_Y + 2, 'Y'], [X0 + 10, BODY_Y + 2, 'Y'], [X0 + 11, BODY_Y + 2, 'Y'], [X0 + 12, BODY_Y + 1, 'Y']], false);
    }

    const sleeve = SLEEVES[outfit] || SLEEVES.casual;
    const hand = feats.has('tattoos') ? 'x' : 'S';
    const armCode = (ch) => (ch === '1' ? sleeve[0] : ch === '2' ? (sleeve[1] === 'S' && feats.has('tattoos') ? 'x' : sleeve[1]) : ch === 'Z' ? hand : ch);
    if (pose.armL === 'cross' && pose.armR === 'cross') {
        const s0 = sleeve[0];
        overlay([[X0 + 3, BODY_Y + 1, s0], [X0 + 3, BODY_Y + 2, s0], [W - 1 - X0 - 3, BODY_Y + 1, s0], [W - 1 - X0 - 3, BODY_Y + 2, s0]]);
        for (let x = X0 + 5; x <= X0 + 14; x++) grid[BODY_Y + 3][x] = x === X0 + 6 || x === X0 + 13 ? hand : (s0 === 'C' ? 'c' : s0);
        grid[BODY_Y + 4][X0 + 4] = 'O';
        grid[BODY_Y + 4][X0 + 15] = 'O';
    } else {
        const left = (ARM[pose.armL] || ARM.down).map(([x, y, ch]) => [x, y, armCode(ch)]);
        const right = (ARM[pose.armR] || ARM.down).map(([x, y, ch]) => [x, y, armCode(ch)]);
        overlay([...left, ...mirrorX(right)]);
    }
    return grid;
}

function drawFace(grid, look, pose) {
    const feats = new Set(look.features || []);
    const bob = pose.bob || 0;
    const d = pose.lookX || 0;
    const y0 = HEAD_Y + bob;
    const at = (x, y) => grid[y0 + y]?.[X0 + x];
    const paint = (x, y, ch) => {
        const gx = X0 + x, gy = y0 + y;
        if (grid[gy] && (grid[gy][gx] === 'S' || grid[gy][gx] === 's')) grid[gy][gx] = ch;
    };
    const male = look.gender === 'male';
    const fierce = (look.traits || []).some(t => t === 'tough' || t === 'cold' || t === 'cocky');

    if (feats.has('stubble') || feats.has('beard')) {
        for (let y = 11; y <= 13; y++) for (let x = 2; x <= 17; x++) {
            if (y === 11 && x > 4 && x < 15) continue;
            if (feats.has('beard')) paint(x, y, (x + y) % 3 ? 'H' : 'h');
            else if ((x + y) % 2) paint(x, y, 's');
        }
        if (feats.has('beard')) { paint(8, 11, 'H'); paint(11, 11, 'H'); }
    }
    if (feats.has('tattoos')) {
        for (const [x, y] of [[4, 13], [5, 13], [6, 12], [13, 13], [14, 13], [15, 12], [3, 12]]) paint(x, y, 'X');
    }
    if (feats.has('freckles')) for (const [x, y] of [[4, 11], [6, 11], [5, 12], [13, 11], [15, 11], [14, 12]]) paint(x, y, 's');
    if (feats.has('mask')) for (let y = 11; y <= 13; y++) for (let x = 2; x <= 17; x++) paint(x, y, 'D');

    for (const ex of [5, 13]) {
        const x = ex + d;
        const patched = feats.has('eyepatch') && ex === 13;
        if (patched) {
            for (const [px, py] of [[x, 9], [x + 1, 9], [x, 10], [x + 1, 10]]) paint(px, py, 'G');
            for (const [px, py] of [[x - 1, 8], [x + 2, 8], [x + 3, 8], [x - 2, 7]]) paint(px, py, 'G');
            continue;
        }
        if (pose.eyes === 'closed') {
            paint(x, 10, 'O'); paint(x + 1, 10, 'O');
        } else if (pose.eyes === 'happy') {
            paint(x, 10, 'O'); paint(x + 1, 9, 'O'); paint(x + 2, 10, 'O');
        } else if (pose.eyes === 'x') {
            paint(x, 9, 'O'); paint(x + 1, 10, 'O'); paint(x, 10, 'O'); paint(x + 1, 9, 'O');
        } else {
            paint(x, 9, 'E'); paint(x + 1, 9, 'W'); paint(x, 10, 'E'); paint(x + 1, 10, 'E');
        }
        if (male || fierce) {
            const inner = ex === 5 ? x + 1 : x;
            const outer = ex === 5 ? x : x + 1;
            paint(outer, fierce ? 7 : 8, 'h');
            paint(inner, 8, 'h');
        } else if (pose.eyes !== 'closed' && pose.eyes !== 'happy') {
            paint(ex === 5 ? x - 1 : x + 2, 9, 'O');
        }
        if (feats.has('glasses')) {
            for (const [px, py] of [[x - 1, 8], [x, 8], [x + 1, 8], [x + 2, 8], [x - 1, 9], [x + 2, 9], [x - 1, 10], [x + 2, 10], [x - 1, 11], [x, 11], [x + 1, 11], [x + 2, 11]]) paint(px, py, 'G');
        }
    }
    if (feats.has('glasses')) for (let x = 8 + d; x <= 11 + d; x++) paint(x, 9, 'G');
    if (feats.has('scar')) { paint(15 + d, 8, 'R'); paint(14 + d, 11, 'R'); paint(15 + d, 12, 'R'); }

    const shy = (look.traits || []).includes('shy') || (look.traits || []).includes('flirty');
    if (pose.blush !== false && (!male || shy || pose.eyes === 'happy') && !feats.has('freckles')) {
        paint(3 + d, 11, 'B'); paint(4 + d, 11, 'B'); paint(15 + d, 11, 'B'); paint(16 + d, 11, 'B');
    }
    if (!feats.has('mask')) {
        const mx = 9 + d;
        if (pose.mouth === 'open') {
            paint(mx, 11, 'M'); paint(mx + 1, 11, 'M'); paint(mx, 12, 'm'); paint(mx + 1, 12, 'm');
        } else if (pose.mouth === 'o') {
            paint(mx, 11, 'M'); paint(mx + 1, 11, 'M'); paint(mx, 12, 'M'); paint(mx + 1, 12, 'M');
        } else if (fierce && male) {
            paint(mx, 11, 'M'); paint(mx + 1, 11, 'M'); paint(mx + 2, 11, 'M');
        } else {
            paint(mx, 11, 'M'); paint(mx + 1, 11, 'M');
        }
        if (feats.has('fangs')) { paint(mx, 12, 'W'); paint(mx + 1, 12, 'W'); }
    }
    if (feats.has('earrings')) { grid[y0 + 11][X0 + 1] = 'Y'; grid[y0 + 11][X0 + 18] = 'Y'; }
}

function applyMosaic(grid, look, pose) {
    if (!look.mosaic) return;
    const bob = pose.bob || 0;
    const head = HEADS[look.hairStyle] || HEADS.bob;
    head.forEach((row, y) => [...row].forEach((ch, x) => {
        if (x < 1 || x > 18 || !'HhLS'.includes(ch)) return;
        const gy = HEAD_Y + bob + y, gx = X0 + x;
        if (grid[gy][gx] !== ch) return;
        const c = look.mosaic[y * 18 + (x - 1)];
        if (c) grid[gy][gx] = hex(c);
    }));
}

function renderSprite(look, palette, style, pose) {
    const grid = composeGrid(look, pose);
    if (style === 'pixel' && look.mosaic) applyMosaic(grid, look, pose);
    else drawFace(grid, look, pose);
    const [cv, ctx] = canvas2d(W, H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const ch = grid[y][x];
            if (ch === '.') continue;
            ctx.fillStyle = ch.length > 1 ? ch : (palette[ch] || '#ff00ff');
            ctx.fillRect(x, y, 1, 1);
        }
    }
    return cv;
}

/* ------------------------------------------------------------------ */
/* Phrases ({{a}} becomes a gendered ending: "спал{{a}}")              */
/* ------------------------------------------------------------------ */

const PHRASES_RU = {
    idle: [
        'Привет, {{user}}!', 'Я тут ✦', '♪ ля-ля-ля ♪', 'Хи-хи', 'Что пишем?', '*зевает*',
        'Хочу печеньку', 'Я — {{char}}! Ну… почти.', '♥', 'Пиу-пиу!', 'Тут уютно', 'Бип-буп!',
    ],
    neutral: ['{{char}} на месте.', 'Что дальше, {{user}}?', 'Хм-м…', 'Я слежу за чатом.', 'Ну-ка, ну-ка…'],
    poke: ['Ай!', 'Щекотно!', 'Хи-хи!', 'Эй!', 'Ещё!', 'Не трогай~', '>_<'],
    sent: ['Ого!', 'Интересно…', 'Сейчас-сейчас!', 'Хм!', 'О-о-о!'],
    wake: ['А? Что?', 'Я не спал{{a}}!', '!', 'Пять минуточек…'],
    fall: ['Уиии!', 'А-а-а!', 'Опа!', 'Лечу!'],
    climb: ['Хоп-хоп', 'Выше!', 'Я скалолаз!'],
    hang: ['Вишу!', 'Держусь!', 'Ух, высоко'],
    drag: ['Эээй!', 'Куда?!', 'Поставь!', 'Ва-а!'],
    hello: ['Та-дам!', 'Это я!', 'Привет-привет!', '✦ Превращение! ✦'],
    stretch: ['*потягивается*', 'Ох, выспал{{a}}сь!'],
};

const TRAIT_PHRASES_RU = {
    energetic: ['Ура-а!', 'Побежали!', 'Мне так весело!', 'Ещё! Ещё!', 'Йо-хо!', 'Давай играть, {{user}}!'],
    shy: ['Э-э… привет…', '*прячется*', 'Н-не смотри так…', '…', '*краснеет*', 'Я тут… немножко.'],
    cold: ['…', 'Хм.', 'Не мешай.', 'Скучно.', 'Как скажешь.', '*молча смотрит*'],
    cocky: ['Я лучший, и ты это знаешь.', 'Восхищайся молча.', 'Хех, легко.', 'Кто тут главный? Я.', 'Смотри и учись, {{user}}.', '*ухмыляется*'],
    tough: ['Не нарывайся.', 'Тут моя территория.', 'Проблемы, {{user}}?', '*хрустит костяшками*', 'Следи за словами.', 'Я всё вижу.'],
    flirty: ['Скучаешь по мне?', '*подмигивает*', 'Ну привет, {{user}}~', 'Не отвлекайся… на меня.', 'Мм, интересно~', 'Ты сегодня хорошо выглядишь.'],
    sweet: ['Ты молодец, {{user}}!', 'Береги себя ♥', 'Обнимашки?', 'Не забудь попить водички!', 'Я рядом ♥', 'Всё будет хорошо.'],
    sarcastic: ['Ну просто восторг.', 'О, опять ты.', 'Гениально. Нет.', '*закатывает глаза*', 'Ага, конечно.', 'Да-да, очень интересно.'],
    lazy: ['*зевает*', 'Можно я полежу?', 'Пять минуточек…', 'Лень…', 'Zzz… а? что?'],
    smart: ['Интересный факт…', 'Логично.', 'Хм, гипотеза.', 'Согласно моим расчётам…', 'Любопытно.'],
    chaotic: ['Хе-хе-хе…', 'Сейчас что-то будет!', 'Бу!', 'А давай всё взорвём?', 'Хи-хи, никто не узнает.', '*устраивает хаос*'],
};

const TRAIT_REACTIONS_RU = {
    cold: { poke: ['Не трогай.', '…', 'Руки.'], hello: ['…Я здесь.', 'Хм.'], drag: ['Отпусти.', '…'], sent: ['Хм.', 'Ясно.'] },
    tough: { poke: ['Э, полегче!', 'Жить надоело?', 'Руки убрал{{a}}… то есть убери!'], hello: ['Я в деле.', 'Ну, здорово.'], drag: ['Поставь, пока цел!', 'Эй!'], sent: ['Ну-ну.', 'Посмотрим.'] },
    cocky: { poke: ['Осторожно, это шедевр.', 'Хех, нравлюсь?'], hello: ['Звезда прибыла.', 'Скучал{{a}}? Знаю.'], drag: ['Аккуратнее с легендой!'], sent: ['Смело.', 'Ну-ка, ну-ка.'] },
    shy: { poke: ['Ой!..', '*краснеет*', 'Н-не надо…'], hello: ['П-привет…'], drag: ['А-а… отпусти…'] },
    flirty: { poke: ['Ммм, ещё~', 'Смелый ход~'], hello: ['Скучал{{a}} по мне?'], drag: ['Куда ты меня несёшь?~'] },
    sweet: { poke: ['Хи-хи, привет ♥'], hello: ['Я пришл{{a}}! ♥'] },
    sarcastic: { poke: ['Очень смешно.', 'Ну и зачем?'], hello: ['О. Снова я.'], drag: ['Прекрасно. Просто прекрасно.'] },
    energetic: { poke: ['Ещё! Ещё!', 'Хи-хи-хи!'], hello: ['Та-да-а-ам!'] },
    lazy: { poke: ['Ну что…', 'Мм?..'], wake: ['Ещё пять минут…', 'Не буди…'] },
    chaotic: { poke: ['Бу!', 'Хе-хе!'], hello: ['Хаос прибыл!'] },
};

const PHRASES_EN = {
    idle: [
        'Hi, {{user}}!', "I'm here ✦", '♪ la-la-la ♪', 'Hehe', "What're we writing?", '*yawns*',
        'I want a cookie', "I'm {{char}}! Well… almost.", '♥', 'Pew-pew!', "It's cozy here", 'Beep-boop!',
    ],
    neutral: ['{{char}} reporting in.', "What's next, {{user}}?", 'Hmm…', "I'm watching the chat.", 'Well, well…'],
    poke: ['Ow!', 'That tickles!', 'Hehe!', 'Hey!', 'Again!', "Don't touch~", '>_<'],
    sent: ['Ooh!', 'Interesting…', 'Wait for it!', 'Hm!', 'Oh-ho!'],
    wake: ['Huh? What?', "I wasn't sleeping!", '!', 'Five more minutes…'],
    fall: ['Wheee!', 'Aaah!', 'Whoops!', "I'm flying!"],
    climb: ['Hup, hup', 'Higher!', "I'm a climber!"],
    hang: ['Hanging in there!', 'Holding on!', "Whoa, it's high"],
    drag: ['Heeey!', 'Where to?!', 'Put me down!', 'Waah!'],
    hello: ['Ta-da!', "It's me!", 'Hi-hi!', '✦ Transform! ✦'],
    stretch: ['*stretches*', 'Ahh, good nap!'],
};

const TRAIT_PHRASES_EN = {
    energetic: ['Yaaay!', "Let's run!", 'This is so fun!', 'More! More!', 'Yo-ho!', "Let's play, {{user}}!"],
    shy: ['U-um… hi…', '*hides*', "D-don't stare…", '…', '*blushes*', "I'm here… a little."],
    cold: ['…', 'Hm.', "Don't bother me.", 'Boring.', 'Whatever you say.', '*stares silently*'],
    cocky: ["I'm the best and you know it.", 'Admire me quietly.', 'Heh, easy.', "Who's the boss? Me.", 'Watch and learn, {{user}}.', '*smirks*'],
    tough: ["Don't push it.", 'This is my turf.', 'Got a problem, {{user}}?', '*cracks knuckles*', 'Watch your mouth.', 'I see everything.'],
    flirty: ['Miss me?', '*winks*', 'Well hello, {{user}}~', "Don't get distracted… by me.", 'Mm, interesting~', 'You look good today.'],
    sweet: ["You're doing great, {{user}}!", 'Take care ♥', 'Hugs?', "Don't forget to drink water!", "I'm right here ♥", "It'll be okay."],
    sarcastic: ['Oh, just wonderful.', 'Oh. You again.', 'Genius. Not.', '*rolls eyes*', 'Yeah, sure.', 'Wow. Fascinating.'],
    lazy: ['*yawns*', 'Can I lie down?', 'Five more minutes…', 'Too lazy…', 'Zzz… huh? what?'],
    smart: ['Fun fact…', 'Logical.', 'Hm, a hypothesis.', 'According to my calculations…', 'Curious.'],
    chaotic: ['Hehehe…', 'Something is about to happen!', 'Boo!', 'Shall we blow it all up?', 'Hehe, no one will know.', '*causes chaos*'],
};

const TRAIT_REACTIONS_EN = {
    cold: { poke: ["Don't touch me.", '…', 'Hands.'], hello: ["…I'm here.", 'Hm.'], drag: ['Let go.', '…'], sent: ['Hm.', 'Noted.'] },
    tough: { poke: ['Easy there!', 'Tired of living?', 'Hands off!'], hello: ["I'm in.", "'Sup."], drag: ['Put me down while you still can!', 'Hey!'], sent: ['Sure, sure.', "We'll see."] },
    cocky: { poke: ["Careful, that's a masterpiece.", 'Heh, like what you see?'], hello: ['The star has arrived.', 'Missed me? I know.'], drag: ['Careful with the legend!'], sent: ['Bold.', 'Oh, do go on.'] },
    shy: { poke: ['Eep!..', '*blushes*', "D-don't…"], hello: ['H-hi…'], drag: ['A-ah… let go…'] },
    flirty: { poke: ['Mmm, again~', 'Bold move~'], hello: ['Miss me?'], drag: ['Where are you taking me?~'] },
    sweet: { poke: ['Hehe, hi ♥'], hello: ["I'm here! ♥"] },
    sarcastic: { poke: ['Very funny.', 'And why?'], hello: ['Oh. Me again.'], drag: ['Great. Just great.'] },
    energetic: { poke: ['More! More!', 'Hee-hee-hee!'], hello: ['Ta-da-a-a!'] },
    lazy: { poke: ['What…', 'Mm?..'], wake: ['Five more minutes…', "Don't wake me…"] },
    chaotic: { poke: ['Boo!', 'Hehe!'], hello: ['Chaos has arrived!'] },
};

const LANGS = {
    ru: { PHRASES: PHRASES_RU, TRAIT_PHRASES: TRAIT_PHRASES_RU, TRAIT_REACTIONS: TRAIT_REACTIONS_RU },
    en: { PHRASES: PHRASES_EN, TRAIT_PHRASES: TRAIT_PHRASES_EN, TRAIT_REACTIONS: TRAIT_REACTIONS_EN },
};

function defaultLang() {
    const ui = (globalThis.navigator?.language || globalThis.localStorage?.getItem('language') || '').toLowerCase();
    return ui.startsWith('ru') || ui.startsWith('uk') || ui.startsWith('be') ? 'ru' : 'en';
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

        this.look = resolveLook(DEFAULT_PALETTE, null, null);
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
    get speed() {
        const tr = this.look.traits || [];
        let k = 1;
        if (tr.includes('energetic') || tr.includes('chaotic')) k *= 1.3;
        if (tr.includes('lazy')) k *= 0.7;
        if (tr.includes('cold')) k *= 0.85;
        return this.host.settings().speed * k;
    }

    hasTrait(t) { return (this.look.traits || []).includes(t); }

    /* ---------- appearance ---------- */

    setLook(look) {
        this.look = look;
        this.palette = buildPalette(look);
        this.cache.clear();
        this.lastKey = '';
    }

    spriteFor(pose) {
        const style = this.host.settings().style;
        const key = [style, pose.legs, pose.armL, pose.armR, pose.eyes, pose.mouth, pose.lookX, pose.bob, pose.blush].join('|');
        let c = this.cache.get(key);
        if (c) return [c, key];
        c = renderSprite(this.look, this.palette, style, pose);
        if (this.cache.size > 200) this.cache.clear();
        this.cache.set(key, c);
        return [c, key];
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
        const g = this.look.gender;
        const out = String(text)
            .replace(/\{\{char\}\}/gi, ctx.name2 || 'бот')
            .replace(/\{\{user\}\}/gi, ctx.name1 || (this.host.settings().lang === 'en' ? 'friend' : 'друг'))
            .replace(/\{\{a\}\}/g, g === 'male' ? '' : g === 'female' ? 'а' : '(а)');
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
            if (talk) this.say(this.idlePhrase('wake'), 1800);
        }
    }

    poke() {
        this.lastActive = performance.now();
        if (this.mode === 'sleep') { this.wake(); this.hop(); return; }
        this.happyUntil = performance.now() + 1200;
        this.say(this.idlePhrase('poke'), 1500);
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
        if (idleFor > (this.hasTrait('lazy') ? 60000 : 180000) && !this.thinking && Math.random() < 0.35) {
            this.setMode('sleep', rand(25, 60));
            this.happyUntil = 0;
            return;
        }
        let chatterW = st.chatter / 25;
        if (this.hasTrait('shy') || this.hasTrait('cold')) chatterW *= 0.6;
        if (this.hasTrait('energetic') || this.hasTrait('chaotic') || this.hasTrait('flirty')) chatterW *= 1.3;
        const lively = this.hasTrait('energetic') || this.hasTrait('chaotic') ? 1.6 : this.hasTrait('lazy') || this.hasTrait('cold') ? 0.6 : 1;
        const options = [
            ['idle', 2.5], ['walk', 3], ['run', 1.2 * lively], ['sit', this.hasTrait('lazy') ? 3.5 : 1.8],
            ['wave', this.hasTrait('cold') || this.hasTrait('tough') ? 0.2 : 0.6],
            ['talk', this.thinking ? 0 : chatterW],
        ];
        const ledges = g.ledges.filter(l => l.el !== this.surf.el);
        if (ledges.length && !this.thinking) options.push(['jump', 2.6 * lively]);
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
                if (Math.random() < 0.6) this.say(this.idlePhrase('hello'), 1800);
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
                if (Math.random() < 0.3) this.say(this.idlePhrase('fall'), 1200);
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

    idlePhrase(kind = 'idle') {
        const traits = this.look.traits || [];
        const { PHRASES, TRAIT_PHRASES, TRAIT_REACTIONS } = LANGS[this.host.settings().lang] || LANGS.ru;
        const custom = (this.host.settings().phrases || '').split('\n').map(s => s.trim()).filter(Boolean);
        let pool;
        if (kind === 'idle') {
            const own = traits.flatMap(t => TRAIT_PHRASES[t] || []);
            pool = own.length ? [...own, ...own, ...PHRASES.neutral] : [...PHRASES.idle, ...PHRASES.neutral];
            if (custom.length) pool = [...custom, ...custom, ...pool];
        } else {
            const byTrait = traits.map(t => TRAIT_REACTIONS[t]?.[kind]).find(Boolean);
            pool = byTrait || PHRASES[kind] || PHRASES.idle;
        }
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
                this.say(this.idlePhrase('drag'), 1400);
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
        this.say(this.idlePhrase('hello'), 1600);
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
                if (this.greet) this.say(this.idlePhrase('hello'), 1800);
            }
        }

        if (this.surf) {
            const rect = this.surfaceRect(this.surf);
            const valid = rect && (this.surf.kind === 'floor' || (rect.top >= g.chatTop + this.s * 6 && rect.top <= g.floorTop - 10));
            if (!valid) {
                if (Math.random() < 0.5) this.say(this.idlePhrase('fall'), 1200);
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
                        if (Math.random() < 0.4) this.say(this.idlePhrase('climb'), 1400);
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
                    if (Math.random() < 0.5) this.say(this.idlePhrase('stretch'), 1800);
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
                        if (Math.random() < 0.5) this.say(this.idlePhrase('hang'), 1500);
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
                    if (Math.random() < 0.5) this.say(this.idlePhrase('fall'), 1200);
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
                    if (Math.random() < 0.6) this.say(this.idlePhrase('fall'), 1200);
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
                if (this.hasTrait('cold') || this.hasTrait('tough') || this.hasTrait('cocky')) { p.armL = 'cross'; p.armR = 'cross'; }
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
                if (this.hasTrait('cold') || this.hasTrait('tough') || this.hasTrait('cocky')) { p.armL = 'cross'; p.armR = 'cross'; }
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
    for (const [k, v] of Object.entries(DEFAULTS)) if (s[k] === undefined) s[k] = structuredClone(v);
    if (!s.chars || typeof s.chars !== 'object') s.chars = {};
    if (s.lang !== 'ru' && s.lang !== 'en') s.lang = defaultLang();
    return s;
}

function currentCharacter() {
    const ctx = getCtx();
    try {
        let file = null;
        if (ctx.groupId) {
            const msg = [...(ctx.chat || [])].reverse().find(m => !m.is_user && !m.is_system && m.original_avatar);
            file = msg?.original_avatar;
            if (!file) {
                const group = (ctx.groups || []).find(g => g.id == ctx.groupId);
                file = group?.members?.[0];
            }
        } else {
            file = ctx.characters?.[ctx.characterId]?.avatar;
        }
        if (!file) return null;
        const ch = (ctx.characters || []).find(c => c.avatar === file) || null;
        return { key: file, ch, name: ch?.name || ctx.name2 || '', url: ctx.getThumbnailUrl('avatar', file) };
    } catch (e) {
        console.warn('[Pixel Buddy] character lookup failed', e);
        return null;
    }
}

function charConf(key, create = false) {
    const s = getSettings();
    if (!key) return {};
    if (!s.chars[key] && create) s.chars[key] = {};
    return s.chars[key] || {};
}

function cleanupConf(key) {
    const s = getSettings();
    const c = s.chars[key];
    if (!c) return;
    if (c.overrides && !Object.keys(c.overrides).length) delete c.overrides;
    if (!c.photo) delete c.photo;
    if (!Object.keys(c).length) delete s.chars[key];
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

function downscalePhoto(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(reader.error);
        reader.onload = async () => {
            try {
                const img = await loadImage(String(reader.result));
                const k = Math.min(1, 240 / Math.max(img.naturalWidth, img.naturalHeight));
                const [cv, ctx] = canvas2d(Math.max(1, Math.round(img.naturalWidth * k)), Math.max(1, Math.round(img.naturalHeight * k)));
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(img, 0, 0, cv.width, cv.height);
                resolve(cv.toDataURL('image/jpeg', 0.88));
            } catch (e) {
                reject(e);
            }
        };
        reader.readAsDataURL(file);
    });
}

const COLOR_FIELDS = [['hair', 'Волосы'], ['skin', 'Кожа'], ['eye', 'Глаза'], ['clothes', 'Одежда'], ['shirt', 'Рубашка'], ['accent', 'Галстук / акцент']];
const FEATURE_KEYS = ['tattoos', 'glasses', 'beard', 'stubble', 'scar', 'freckles', 'earrings', 'eyepatch', 'catEars', 'foxEars', 'horns', 'elfEars', 'halo', 'wings', 'tail', 'crown', 'hat', 'headphones', 'mask', 'necklace', 'bow', 'fangs'];

const SETTINGS_HTML = `
<div id="pixel_buddy_settings" class="pixel-buddy-settings">
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>Pixel Buddy</b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content">
      <label class="checkbox_label"><input type="checkbox" id="pb_enabled"><span>Показывать пиксельного друга</span></label>
      <label for="pb_style">Стиль</label>
      <select id="pb_style" class="text_pole">
        <option value="chibi">Милый чиби</option>
        <option value="pixel">Пиксель-аватар (лицо из картинки)</option>
      </select>
      <label for="pb_lang">Язык чиби / Buddy language</label>
      <select id="pb_lang" class="text_pole">
        <option value="ru">Русский</option>
        <option value="en">English</option>
      </select>
      <label for="pb_scale">Размер: <span id="pb_scale_val"></span></label>
      <input type="range" id="pb_scale" min="2" max="5" step="1">
      <label for="pb_speed">Скорость: <span id="pb_speed_val"></span></label>
      <input type="range" id="pb_speed" min="0.5" max="2" step="0.1">
      <label for="pb_chatter">Болтливость: <span id="pb_chatter_val"></span></label>
      <input type="range" id="pb_chatter" min="0" max="100" step="5">
      <label class="checkbox_label"><input type="checkbox" id="pb_readcard"><span>Читать описание, личность и лорбук бота</span></label>
      <label class="checkbox_label"><input type="checkbox" id="pb_quotes"><span>Цитировать реплики бота из чата</span></label>
      <label class="checkbox_label"><input type="checkbox" id="pb_ledges"><span>Прыгать и сидеть на сообщениях</span></label>
      <label class="checkbox_label"><input type="checkbox" id="pb_through"><span>Пропускать касания сквозь него</span></label>
      <label for="pb_phrases">Свои фразы (по одной в строке, можно {{char}} и {{user}})</label>
      <textarea id="pb_phrases" class="text_pole" rows="3" placeholder="Я люблю тебя, {{user}}!"></textarea>
      <div class="flex-container">
        <div id="pb_recall" class="menu_button menu_button_icon"><i class="fa-solid fa-hand-sparkles"></i><span>Позвать</span></div>
        <div id="pb_redraw" class="menu_button menu_button_icon"><i class="fa-solid fa-wand-magic-sparkles"></i><span>Превратить заново</span></div>
      </div>

      <hr>
      <div class="pb-char">
        <div class="pb-char-head">
          <canvas id="pb_preview" width="24" height="27"></canvas>
          <div>
            <b>Внешность: <span id="pb_char_name">—</span></b>
            <small id="pb_detected" class="pb-note"></small>
          </div>
        </div>
        <div class="flex-container">
          <div id="pb_photo_btn" class="menu_button menu_button_icon"><i class="fa-solid fa-image"></i><span>Загрузить фото</span></div>
          <div id="pb_photo_clear" class="menu_button menu_button_icon"><i class="fa-solid fa-xmark"></i><span>Убрать фото</span></div>
          <input type="file" id="pb_photo_input" accept="image/*" hidden>
        </div>
        <img id="pb_photo_preview" class="pb-photo-preview" alt="">
        <div class="pb-grid">
          <label>Пол<select id="pb_o_gender" class="text_pole"><option value="">авто</option><option value="male">парень</option><option value="female">девушка</option></select></label>
          <label>Причёска<select id="pb_o_hairStyle" class="text_pole"><option value="">авто</option>${Object.entries(HAIR_NAMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
          <label>Одежда<select id="pb_o_outfit" class="text_pole"><option value="">авто</option>${Object.entries(OUTFIT_NAMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        </div>
        <div class="pb-colors">
          ${COLOR_FIELDS.map(([k, v]) => `<label class="pb-color"><input type="color" id="pb_c_${k}"><span>${v}</span></label>`).join('')}
        </div>
        <div class="pb-features">
          ${FEATURE_KEYS.map(k => `<label class="checkbox_label"><input type="checkbox" data-pb-feature="${k}"><span>${FEATURE_NAMES[k]}</span></label>`).join('')}
        </div>
        <div id="pb_o_reset" class="menu_button menu_button_icon"><i class="fa-solid fa-rotate-left"></i><span>Сбросить ручные правки</span></div>
        <small class="pb-note">Без API и ключей: внешность и характер берутся из картинки и текста карточки прямо в браузере.</small>
      </div>
    </div>
  </div>
</div>`;

let buddy = null;
let loadToken = 0;
let lastKey;
let current = null;
const avatarCache = new Map();

const host = {
    settings: getSettings,
    ctx: getCtx,
};

async function analyzeCached(url) {
    if (!avatarCache.has(url)) avatarCache.set(url, analyzeAvatar(url).catch((e) => { avatarCache.delete(url); throw e; }));
    return avatarCache.get(url);
}

async function refreshLook(animate, greet = animate) {
    const token = ++loadToken;
    const target = currentCharacter();
    const conf = charConf(target?.key);
    let avatarLook = { ...DEFAULT_PALETTE };
    const src = conf.photo || target?.url;
    if (src) {
        try {
            avatarLook = await analyzeCached(src);
        } catch (e) {
            console.warn('[Pixel Buddy] could not read the picture, using default colors', e);
        }
    }
    let traits = null;
    let hasText = false;
    if (target?.ch && getSettings().readCard) {
        try {
            const sources = await gatherCharacterSources(getCtx(), target.ch);
            hasText = sources.length > 0;
            traits = parseCharacter(sources, target.name);
        } catch (e) {
            console.warn('[Pixel Buddy] could not read the character card', e);
        }
    }
    if (token !== loadToken) return;
    const look = resolveLook(avatarLook, traits, conf.overrides, !!conf.photo);
    current = { target, conf, traits, hasText, look };
    updateCharPanel();
    if (!buddy) return;
    const changed = target?.key !== lastKey;
    lastKey = target?.key;
    if (animate && buddy.running && (changed || animate === 'force')) buddy.transform(look, greet);
    else buddy.setLook(look);
}

function updateCharPanel() {
    const $ = (id) => document.getElementById(id);
    if (!$('pb_char_name') || !current) return;
    const { target, conf, traits, hasText, look } = current;
    $('pb_char_name').textContent = target?.name || 'нет персонажа';
    $('pb_detected').textContent = !getSettings().readCard ? 'Чтение карточки выключено — внешность только из картинки.'
        : describeTraits(traits || {}, hasText);
    const o = conf.overrides || {};
    $('pb_o_gender').value = o.gender || '';
    $('pb_o_hairStyle').value = o.hairStyle || '';
    $('pb_o_outfit').value = o.outfit || '';
    for (const [k] of COLOR_FIELDS) {
        const el = $(`pb_c_${k}`);
        el.value = hex(look[k] || [128, 128, 128]);
        el.closest('.pb-color').classList.toggle('pb-set', !!o[k]);
    }
    const feats = new Set(look.features);
    document.querySelectorAll('[data-pb-feature]').forEach(el => { el.checked = feats.has(el.dataset.pbFeature); });
    const prev = $('pb_photo_preview');
    if (conf.photo) { prev.src = conf.photo; prev.style.display = ''; } else { prev.removeAttribute('src'); prev.style.display = 'none'; }
    $('pb_photo_clear').style.display = conf.photo ? '' : 'none';
    const cv = $('pb_preview');
    const g = cv.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.drawImage(renderSprite(look, buildPalette(look), getSettings().style, { legs: 'stand', armL: 'down', armR: 'down', eyes: 'open', mouth: 'closed', lookX: 0, bob: 0, blush: true }), 0, 0);
}

function setOverride(field, value) {
    const key = current?.target?.key;
    if (!key) {
        toastr?.info?.('Сначала откройте чат с персонажем');
        return;
    }
    const conf = charConf(key, true);
    conf.overrides = conf.overrides || {};
    if (value === '' || value === null || value === undefined) delete conf.overrides[field];
    else conf.overrides[field] = value;
    cleanupConf(key);
    getCtx().saveSettingsDebounced();
    refreshLook(false);
}

function applyEnabled() {
    const s = getSettings();
    if (s.enabled) {
        if (!buddy) {
            buddy = new PixelBuddy(host);
            lastKey = undefined;
            refreshLook(false);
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
    $('pb_lang').value = s.lang;
    $('pb_scale').value = s.scale;
    $('pb_speed').value = s.speed;
    $('pb_chatter').value = s.chatter;
    $('pb_readcard').checked = s.readCard;
    $('pb_quotes').checked = s.quotes;
    $('pb_ledges').checked = s.sitOnMessages;
    $('pb_through').checked = s.clickThrough;
    $('pb_phrases').value = s.phrases;
    labels();

    $('pb_enabled').addEventListener('change', (e) => { s.enabled = e.target.checked; save(); applyEnabled(); });
    $('pb_style').addEventListener('change', (e) => { s.style = e.target.value; save(); refreshLook('force', false); });
    $('pb_lang').addEventListener('change', (e) => { s.lang = e.target.value; save(); if (buddy) buddy.say(buddy.idlePhrase('hello'), 1800); });
    $('pb_scale').addEventListener('input', (e) => { s.scale = Number(e.target.value); labels(); save(); if (buddy) buddy.geo = null; });
    $('pb_speed').addEventListener('input', (e) => { s.speed = Number(e.target.value); labels(); save(); });
    $('pb_chatter').addEventListener('input', (e) => { s.chatter = Number(e.target.value); labels(); save(); });
    $('pb_readcard').addEventListener('change', (e) => { s.readCard = e.target.checked; save(); refreshLook('force', false); });
    $('pb_quotes').addEventListener('change', (e) => { s.quotes = e.target.checked; save(); });
    $('pb_ledges').addEventListener('change', (e) => { s.sitOnMessages = e.target.checked; save(); if (buddy) buddy.geo = null; });
    $('pb_through').addEventListener('change', (e) => { s.clickThrough = e.target.checked; save(); applyEnabled(); });
    $('pb_phrases').addEventListener('input', (e) => { s.phrases = e.target.value; save(); });
    $('pb_recall').addEventListener('click', () => { if (buddy) buddy.recall(); });
    $('pb_redraw').addEventListener('click', () => { avatarCache.clear(); refreshLook('force'); });

    $('pb_photo_btn').addEventListener('click', () => {
        if (!current?.target?.key) { toastr?.info?.('Сначала откройте чат с персонажем'); return; }
        $('pb_photo_input').click();
    });
    $('pb_photo_input').addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        const key = current?.target?.key;
        if (!file || !key) return;
        try {
            const data = await downscalePhoto(file);
            charConf(key, true).photo = data;
            save();
            refreshLook('force');
        } catch (err) {
            console.warn('[Pixel Buddy] photo load failed', err);
            toastr?.error?.('Не получилось открыть эту картинку');
        }
    });
    $('pb_photo_clear').addEventListener('click', () => {
        const key = current?.target?.key;
        if (!key) return;
        const conf = charConf(key);
        if (conf.photo && avatarCache.has(conf.photo)) avatarCache.delete(conf.photo);
        delete conf.photo;
        cleanupConf(key);
        save();
        refreshLook('force');
    });
    for (const f of ['gender', 'hairStyle', 'outfit']) {
        $(`pb_o_${f}`).addEventListener('change', (e) => setOverride(f, e.target.value));
    }
    for (const [k] of COLOR_FIELDS) {
        $(`pb_c_${k}`).addEventListener('change', (e) => setOverride(k, e.target.value));
    }
    document.querySelectorAll('[data-pb-feature]').forEach(el => el.addEventListener('change', () => {
        const list = [...document.querySelectorAll('[data-pb-feature]')].filter(x => x.checked).map(x => x.dataset.pbFeature);
        setOverride('features', list);
    }));
    $('pb_o_reset').addEventListener('click', () => {
        const key = current?.target?.key;
        if (!key) return;
        const conf = charConf(key);
        delete conf.overrides;
        cleanupConf(key);
        save();
        refreshLook('force', false);
    });
}

function bindEvents() {
    const ctx = getCtx();
    const { eventSource } = ctx;
    const ev = ctx.eventTypes || ctx.event_types;
    let editTimer = null;
    const refreshSoon = () => { clearTimeout(editTimer); editTimer = setTimeout(() => refreshLook(false), 1200); };
    eventSource.on(ev.CHAT_CHANGED, () => setTimeout(() => refreshLook(true), 50));
    if (ev.GROUP_MEMBER_DRAFTED) eventSource.on(ev.GROUP_MEMBER_DRAFTED, () => setTimeout(() => refreshLook(true), 50));
    if (ev.CHARACTER_EDITED) eventSource.on(ev.CHARACTER_EDITED, refreshSoon);
    if (ev.WORLDINFO_UPDATED) eventSource.on(ev.WORLDINFO_UPDATED, refreshSoon);
    eventSource.on(ev.GENERATION_STARTED, (type, _opts, dryRun) => { if (!dryRun && type !== 'quiet' && buddy) buddy.think(true); });
    const stopThinking = () => { if (buddy) buddy.think(false); };
    eventSource.on(ev.GENERATION_ENDED, stopThinking);
    if (ev.GENERATION_STOPPED) eventSource.on(ev.GENERATION_STOPPED, stopThinking);
    eventSource.on(ev.MESSAGE_SENT, () => {
        if (!buddy) return;
        buddy.lastActive = performance.now();
        buddy.wake(false);
        if (Math.random() < getSettings().chatter / 100) buddy.say(buddy.idlePhrase('sent'), 1600);
    });
    eventSource.on(ev.MESSAGE_RECEIVED, (id, type) => {
        if (!buddy) return;
        buddy.think(false);
        const s = getSettings();
        const msg = getCtx().chat?.[id];
        if (!msg || msg.is_user || msg.is_system) return;
        if (getCtx().groupId) setTimeout(() => refreshLook(true, false), 50);
        if (!s.quotes || Math.random() > Math.max(0.15, s.chatter / 100)) return;
        const text = messageSnippet(msg.mes);
        if (text) setTimeout(() => { if (buddy) { buddy.wake(false); buddy.say(text, 3800); } }, type === 'first_message' ? 2200 : 600);
    });
}

(function init() {
    if (!globalThis.SillyTavern?.getContext) {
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

export { analyzeAvatar, parseCharacter, gatherCharacterSources, resolveLook, describeTraits, buildPalette, renderSprite, composeGrid, PixelBuddy, messageSnippet, DEFAULT_PALETTE, W, H };
