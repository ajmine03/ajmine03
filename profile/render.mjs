import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const AVATAR_PATH = path.join(__dirname, 'avatar.jpg');
const CARDS_DIR = path.join(__dirname, 'cards');
const FONT_REGULAR_PATH = path.join(
  ROOT_DIR,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'
);
const FONT_BOLD_PATH = path.join(
  ROOT_DIR,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'
);

const THEMES = {
  light: {
    card: '#FBF3EC',
    surface: '#F5E9E0',
    border: '#EAD3CC',
    text: '#1E0B0C',
    secondary: '#7A5E5A',
    squares: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
    avatarShades: ['#F1E2DD', '#F7CFC9', '#F4A69D', '#EE746A', '#E1141A', '#BA0F15', '#8C090E'],
    accent: '#E1141A',
    accentBright: '#9A0B10',
    glow: '#FF5A5E',
  },
  dark: {
    card: '#140A0B',
    surface: '#1C0E10',
    border: '#2E1A1C',
    text: '#FBF3EC',
    secondary: '#A98F8B',
    squares: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
    avatarShades: ['#24100F', '#421013', '#6A1116', '#9A1218', '#C8141A', '#E1141A', '#FF5A5E'],
    accent: '#E1141A',
    accentBright: '#FF5A5E',
    glow: '#FF8A8D',
  },
};

// 5x7 pixel font for the header name (supports A-Z, 0-9, space, -, _)
const PIXEL_FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  _: ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
};

const ICON_ALIASES = {
  'c++': 'siCplusplus',
  cpp: 'siCplusplus',
  c: 'siC',
  java: 'siOpenjdk',
  javascript: 'siJavascript',
  js: 'siJavascript',
  typescript: 'siTypescript',
  ts: 'siTypescript',
  python: 'siPython',
  rust: 'siRust',
  git: 'siGit',
  linux: 'siLinux',
  react: 'siReact',
  arduino: 'siArduino',
  'node.js': 'siNodedotjs',
  nodejs: 'siNodedotjs',
  nextjs: 'siNextdotjs',
  'next.js': 'siNextdotjs',
  gsap: 'siGreensock',
  'three.js': 'siThreedotjs',
  threejs: 'siThreedotjs',
  github: 'siGithub',
  linkedin: 'siLinkedin',
  instagram: 'siInstagram',
  tryhackme: 'siTryhackme',
  leetcode: 'siLeetcode',
  codeforces: 'siCodeforces',
  docker: 'siDocker',
  email: 'siGmail',
};

function getSimpleIconPath(name) {
  const key = name.toLowerCase().trim();
  const alias = ICON_ALIASES[key];
  if (alias && simpleIcons[alias]) {
    return simpleIcons[alias].path;
  }
  const normalized = 'si' + key.replace(/[^a-z0-9]/g, '').replace(/^[a-z]/, (c) => c.toUpperCase());
  for (const [k, v] of Object.entries(simpleIcons)) {
    if (k.toLowerCase() === normalized.toLowerCase() && v?.path) {
      return v.path;
    }
  }
  // Clean fallback terminal/code line icon (24x24 viewBox)
  return 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm4 3 3 3-3 3m5 0h3';
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function shortHash(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 7);
}

function seededNoise(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

const MAX_PROJECTS = 6;

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let i = 0;
  for (let lineIdx = 0; lineIdx < maxLines && i < words.length; lineIdx++) {
    let current = '';
    while (i < words.length) {
      const next = current ? `${current} ${words[i]}` : words[i];
      if (next.length <= maxChars) {
        current = next;
        i++;
      } else {
        break;
      }
    }
    if (!current && i < words.length) {
      current = words[i].slice(0, maxChars);
      i++;
    }
    if (lineIdx === maxLines - 1 && i < words.length) {
      if (current.length >= maxChars) {
        current = current.slice(0, Math.max(0, maxChars - 1)).trimEnd() + '…';
      } else {
        current = current.replace(/[.,;:\s]+$/, '') + '…';
      }
    }
    lines.push(current);
  }
  return lines;
}

function getSampleData(username) {
  const weeks = [];
  const baseDate = new Date('2025-12-21T00:00:00Z');
  for (let w = 0; w < 53; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(baseDate.getTime() + (w * 7 + d) * 86400000);
      const dateStr = dt.toISOString().slice(0, 10);
      const isStreakWindow = w >= 28 && w <= 31;
      const r = seededNoise(w + 3, d + 7);
      let count = 0;
      if (isStreakWindow) {
        count = 2 + Math.floor(r * 6);
      } else if (r > 0.38) {
        count = Math.floor((r - 0.35) * 12);
      }
      days.push({ date: dateStr, contributionCount: count });
    }
    weeks.push({ contributionDays: days });
  }

  return {
    isSample: true,
    username,
    followers: 11,
    stats: {
      commits: 412,
      prs: 28,
      issues: 19,
      stars: 9,
      repos: 31,
    },
    languages: [
      { name: 'Rust', color: '#dea584', percent: 34 },
      { name: 'Python', color: '#3572A5', percent: 26 },
      { name: 'C', color: '#555555', percent: 16 },
      { name: 'TypeScript', color: '#3178c6', percent: 14 },
      { name: 'Java', color: '#b07219', percent: 10 },
    ],
    streak: {
      totalContributions: 486,
      current: { length: 6, start: '2026-12-10', end: '2026-12-15' },
      longest: { length: 28, start: '2026-07-05', end: '2026-08-01' },
      weeks,
    },
  };
}

async function buildFontFaceCss(text, regularFontBuf, boldFontBuf) {
  const uniqueChars = Array.from(new Set(text + '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ .,:;-_>/|()[]+#%@&*'))
    .join('');
  const [subReg, subBold] = await Promise.all([
    subsetFont(regularFontBuf, uniqueChars, { targetFormat: 'woff2' }),
    subsetFont(boldFontBuf, uniqueChars, { targetFormat: 'woff2' }),
  ]);
  return `
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 400;
      src: url(data:font/woff2;base64,${Buffer.from(subReg).toString('base64')}) format('woff2');
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      src: url(data:font/woff2;base64,${Buffer.from(subBold).toString('base64')}) format('woff2');
    }
  `;
}

async function wrapSvg({ width, height, title, css, body, textContent, fontBufs }) {
  const fontCss = await buildFontFaceCss(textContent + title, fontBufs.regular, fontBufs.bold);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style>
    ${fontCss}
    * { box-sizing: border-box; }
    text { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }
    ${css}
  </style>
  ${body}
</svg>
`;
}

function cardChrome(width, height, theme, headerLeft, headerRight, isSample = false) {
  const samplePill = isSample
    ? `<g transform="translate(${width - 130}, 16)">
         <rect width="106" height="22" rx="6" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
         <text x="53" y="15" text-anchor="middle" font-size="10" fill="${theme.secondary}">Sample data</text>
       </g>`
    : '';
  const rightX = isSample ? width - 144 : width - 24;
  return `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/>
    <text x="24" y="31" font-size="18" font-weight="700" fill="${theme.text}">${escapeXml(headerLeft)}</text>
    <text x="${rightX}" y="31" text-anchor="end" font-size="15" fill="${theme.secondary}">${escapeXml(headerRight)}</text>
    ${samplePill}
    <line x1="24" y1="46" x2="${width - 24}" y2="46" stroke="${theme.border}" stroke-width="1"/>
  `;
}

async function getAvatarGrid() {
  try {
    const { data, info } = await sharp(AVATAR_PATH)
      .rotate()
      .resize(40, 40, { fit: 'cover', position: 'center' })
      .grayscale()
      .normalize()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const grid = [];
    for (let y = 0; y < info.height; y++) {
      const row = [];
      for (let x = 0; x < info.width; x++) {
        row.push(data[y * info.width + x]);
      }
      grid.push(row);
    }
    return grid;
  } catch {
    // Fallback 40x40 geometric portrait silhouette
    const grid = [];
    for (let y = 0; y < 40; y++) {
      const row = [];
      for (let x = 0; x < 40; x++) {
        const dx = x - 19.5;
        const dyHead = y - 14;
        const head = dx * dx + dyHead * dyHead < 64;
        const shoulders = y > 23 && Math.abs(dx) < 13 - (y - 24) * 0.2;
        row.push(head || shoulders ? 70 : 240);
      }
      grid.push(row);
    }
    return grid;
  }
}

async function renderHeader(config, themeName, avatarGrid, fontBufs) {
  const t = THEMES[themeName];
  const width = 1280;
  const height = 420;

  // 40x40 avatar square grid on the left
  const cell = 7.5;
  const gap = 1.5;
  const step = cell + gap;
  const avX = 28;
  const avY = 30;
  const avatarRects = [];

  for (let y = 0; y < 40; y++) {
    for (let x = 0; x < 40; x++) {
      const lum = avatarGrid[y][x];
      // Map luminance to 0..6 shade index; preserve natural light/shadow in both modes
      const shadeIdx =
        themeName === 'light'
          ? Math.min(6, Math.max(0, Math.floor(((255 - lum) / 255) * 6.99)))
          : Math.min(6, Math.max(0, Math.floor((lum / 255) * 6.99)));
      const fill = t.avatarShades[shadeIdx];
      const delay = ((x + y) * 0.015).toFixed(3);
      avatarRects.push(
        `<rect class="av" x="${(avX + x * step).toFixed(1)}" y="${(avY + y * step).toFixed(1)}" width="${cell}" height="${cell}" rx="1.8" fill="${fill}" style="animation-delay:${delay}s"/>`
      );
    }
  }

  // Right side: 5x7 pixel font name on a contribution grid
  const rawName = (config.headerName || config.username || 'AJMINE').toUpperCase().slice(0, 8);
  const letterW = 5;
  const letterGap = 1;
  const totalNameCols = rawName.length * letterW + Math.max(0, rawName.length - 1) * letterGap;
  const gridCols = Math.max(46, totalNameCols + 6);
  const gridRows = 11;
  const startCol = Math.floor((gridCols - totalNameCols) / 2);
  const startRow = 2;

  const litSet = new Set();
  for (let i = 0; i < rawName.length; i++) {
    const ch = rawName[i];
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    const colOffset = startCol + i * (letterW + letterGap);
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (glyph[r][c] === '1') {
          litSet.add(`${colOffset + c},${startRow + r}`);
        }
      }
    }
  }

  const gX = 420;
  const gY = 48;
  const gCell = 15;
  const gGap = 3;
  const gStep = gCell + gGap;
  const nameRects = [];

  for (let c = 0; c < gridCols; c++) {
    for (let r = 0; r < gridRows; r++) {
      const isLit = litSet.has(`${c},${r}`);
      const x = gX + c * gStep;
      const y = gY + r * gStep;
      const noise = seededNoise(c + 11, r + 23);
      const bgShade = noise > 0.72 ? t.squares[1] : t.squares[0];
      const delay = (c * 0.025 + r * 0.015).toFixed(3);
      if (isLit) {
        nameRects.push(
          `<rect class="px-bg" x="${x}" y="${y}" width="${gCell}" height="${gCell}" rx="3" fill="${bgShade}"/>` +
            `<rect class="px-lit" x="${x}" y="${y}" width="${gCell}" height="${gCell}" rx="3" fill="${t.accentBright}" style="animation-delay:${delay}s"/>`
        );
      } else {
        nameRects.push(
          `<rect class="px-dim" x="${x}" y="${y}" width="${gCell}" height="${gCell}" rx="3" fill="${bgShade}" style="animation-delay:${delay}s"/>`
        );
      }
    }
  }

  const role = config.role || 'Developer';
  const location = config.location || '';
  const handle = `@${config.username}`;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="20" y="22" width="376" height="376" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    ${avatarRects.join('\n    ')}
    <g>
      <text x="${gX}" y="36" font-size="17" fill="${t.secondary}">${escapeXml(handle)} · README.md</text>
      ${nameRects.join('\n      ')}
      <text class="meta" x="${gX}" y="294" font-size="23" font-weight="700" fill="${t.text}">${escapeXml(role)}</text>
      <text class="meta" x="${gX}" y="330" font-size="20" fill="${t.secondary}">${escapeXml(location)}</text>
      <rect x="${gX}" y="354" width="236" height="34" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
      <rect x="${gX + 12}" y="366" width="10" height="10" rx="2" fill="${t.accentBright}"/>
      <text x="${gX + 30}" y="377" font-size="17" fill="${t.text}">git status: active</text>
    </g>
  `;

  const css = `
    .av { animation: avPop 12s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .px-lit { animation: litBuild 12s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .px-dim { animation: dimPulse 12s ease-in-out infinite; }
    .meta { animation: fadeHold 12s ease-in-out infinite; }
    @keyframes avPop {
      0% { opacity: 0.08; transform: scale(0.5); }
      6% { opacity: 1; transform: scale(1); }
      86% { opacity: 1; transform: scale(1); }
      94% { opacity: 0.08; transform: scale(0.5); }
      100% { opacity: 0.08; transform: scale(0.5); }
    }
    @keyframes litBuild {
      0% { opacity: 0; transform: scale(0.4); }
      6% { opacity: 1; transform: scale(1.06); }
      12% { opacity: 1; transform: scale(1); }
      45% { fill: ${t.accentBright}; }
      52% { fill: ${t.glow}; }
      60% { fill: ${t.accentBright}; }
      86% { opacity: 1; transform: scale(1); }
      94% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 0; transform: scale(0.4); }
    }
    @keyframes dimPulse {
      0% { opacity: 0.9; }
      6% { opacity: 0.45; }
      86% { opacity: 0.45; }
      94% { opacity: 0.9; }
      100% { opacity: 0.9; }
    }
    @keyframes fadeHold {
      0% { opacity: 0; }
      8% { opacity: 1; }
      86% { opacity: 1; }
      95% { opacity: 0; }
      100% { opacity: 0; }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: `${rawName} — GitHub Profile Header`,
    css,
    body,
    textContent: `${handle} README.md ${role} ${location} git status: active`,
    fontBufs,
  });
}

async function renderAbout(config, themeName, fontBufs) {
  const t = THEMES[themeName];
  const commits = config.about || [];
  const width = 1280;
  const rowH = 54;
  const startY = 82;
  const height = startY + commits.length * rowH + 24;
  const lineEndY = startY + Math.max(0, commits.length - 1) * rowH;
  const lineLen = Math.max(10, lineEndY - startY);

  const rows = commits.map((item, i) => {
    const y = startY + i * rowH;
    const hash = shortHash(item.message);
    const delay = (i * 0.25).toFixed(2);
    const headTag = i === 0 ? '(HEAD -> main) ' : '';
    const msgX = i === 0 ? 342 : 172;
    return `
      <g class="commit" style="animation-delay:${delay}s">
        <circle cx="48" cy="${y - 5}" r="6" fill="${i === 0 ? t.accentBright : t.card}" stroke="${t.accentBright}" stroke-width="2.5"/>
        <text x="74" y="${y}" font-size="17" font-weight="700" fill="${t.accentBright}">${hash}</text>
        ${i === 0 ? `<text x="172" y="${y}" font-size="17" font-weight="700" fill="${t.secondary}">(HEAD -&gt; main)</text>` : ''}
        <text x="${msgX}" y="${y}" font-size="18" fill="${t.text}">${escapeXml(item.message)}</text>
        <text x="${width - 28}" y="${y}" text-anchor="end" font-size="16" fill="${t.secondary}">${escapeXml(item.date)}</text>
      </g>
    `;
  });

  const body = `
    ${cardChrome(width, height, t, 'about', 'git log --graph')}
    <line class="branch-line" x1="48" y1="${startY - 4}" x2="48" y2="${lineEndY - 4}" stroke="${t.accent}" stroke-width="2.5" stroke-dasharray="${lineLen}" stroke-dashoffset="0"/>
    ${rows.join('\n    ')}
  `;

  const css = `
    .branch-line { animation: drawBranch 12s ease-in-out infinite; }
    .commit { animation: commitIn 12s ease-in-out infinite; }
    @keyframes drawBranch {
      0% { stroke-dashoffset: ${lineLen}; }
      12% { stroke-dashoffset: 0; }
      86% { stroke-dashoffset: 0; }
      94% { stroke-dashoffset: ${lineLen}; }
      100% { stroke-dashoffset: ${lineLen}; }
    }
    @keyframes commitIn {
      0% { opacity: 0; transform: translateX(-8px); }
      7% { opacity: 1; transform: translateX(0); }
      86% { opacity: 1; transform: translateX(0); }
      94% { opacity: 0; transform: translateX(-8px); }
      100% { opacity: 0; transform: translateX(-8px); }
    }
  `;

  const textContent = commits.map((c) => `${shortHash(c.message)} ${c.message} ${c.date}`).join(' ') + ' about git log --graph (HEAD -> main)';
  return wrapSvg({ width, height, title: 'About — git log', css, body, textContent, fontBufs });
}

async function renderStack(config, themeName, fontBufs) {
  const t = THEMES[themeName];
  const stack = (config.stack || []).slice(0, 16);
  const cols = 8;
  const rowsCount = Math.max(1, Math.ceil(stack.length / cols));
  const width = 1280;
  const tileW = 142;
  const tileH = 104;
  const gapX = 14;
  const gapY = 14;
  const startX = 24;
  const startY = 66;
  const height = startY + rowsCount * tileH + (rowsCount - 1) * gapY + 24;

  const tiles = stack.map((tool, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = startX + c * (tileW + gapX);
    const y = startY + r * (tileH + gapY);
    const iconPath = getSimpleIconPath(tool);
    const delay = (idx * 0.08).toFixed(2);
    return `
      <g transform="translate(${x}, ${y})">
        <g class="tile" style="animation-delay:${delay}s">
          <rect width="${tileW}" height="${tileH}" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
          <g transform="translate(${tileW / 2 - 16}, 20) scale(1.333)">
            <path d="${iconPath}" fill="${t.text}"/>
          </g>
          <text x="${tileW / 2}" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="${t.text}">${escapeXml(tool)}</text>
        </g>
      </g>
    `;
  });

  const body = `
    ${cardChrome(width, height, t, 'stack', `ls ~/stack | wc -l  ${stack.length}`)}
    ${tiles.join('\n    ')}
  `;

  const css = `
    .tile { animation: flipTile 12s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes flipTile {
      0% { opacity: 0; transform: scaleY(0.15); }
      6% { opacity: 1; transform: scaleY(1); }
      86% { opacity: 1; transform: scaleY(1); }
      94% { opacity: 0; transform: scaleY(0.15); }
      100% { opacity: 0; transform: scaleY(0.15); }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: 'Tech Stack',
    css,
    body,
    textContent: `stack ls ~/stack | wc -l ${stack.length} ${stack.join(' ')}`,
    fontBufs,
  });
}

async function renderStats(data, themeName, fontBufs) {
  const t = THEMES[themeName];
  const width = 630;
  const height = 340;
  const s = data.stats;
  const items = [
    { label: 'Commits', value: s.commits },
    { label: 'PRs', value: s.prs },
    { label: 'Issues', value: s.issues },
    { label: 'Stars', value: s.stars },
    { label: 'Repos', value: s.repos },
  ];

  const maxLog = Math.max(1, ...items.map((it) => Math.log10(it.value + 1)));
  const maxBlocks = 10;
  const colW = 92;
  const gap = 22;
  const startX = 41;
  const baseY = 286;
  const blockW = 54;
  const blockH = 14;
  const blockGap = 4;

  const towers = items.map((it, i) => {
    const cx = startX + i * (colW + gap) + colW / 2;
    const bx = cx - blockW / 2;
    const count = it.value === 0 ? 1 : Math.max(1, Math.round((Math.log10(it.value + 1) / maxLog) * maxBlocks));
    const blocks = [];
    for (let b = 0; b < count; b++) {
      const by = baseY - (b + 1) * (blockH + blockGap);
      const shadeIdx = Math.min(4, 1 + Math.floor((b / maxBlocks) * 4));
      const delay = (i * 0.14 + b * 0.05).toFixed(2);
      blocks.push(
        `<rect class="blk" x="${bx}" y="${by}" width="${blockW}" height="${blockH}" rx="3" fill="${t.squares[shadeIdx]}" style="animation-delay:${delay}s"/>`
      );
    }
    const topY = baseY - count * (blockH + blockGap) - 10;
    return `
      <g>
        ${blocks.join('\n        ')}
        <text class="num" x="${cx}" y="${topY}" text-anchor="middle" font-size="20" font-weight="700" fill="${t.text}" style="animation-delay:${(i * 0.14 + count * 0.05).toFixed(2)}s">${it.value}</text>
        <text x="${cx}" y="316" text-anchor="middle" font-size="17" fill="${t.secondary}">${it.label}</text>
      </g>
    `;
  });

  const body = `
    ${cardChrome(width, height, t, 'stats', 'log scale', data.isSample)}
    ${towers.join('\n    ')}
  `;

  const css = `
    .blk { animation: dropBlock 12s ease-in-out infinite; }
    .num { animation: numFade 12s ease-in-out infinite; }
    @keyframes dropBlock {
      0% { opacity: 0; transform: translateY(-28px); }
      6% { opacity: 1; transform: translateY(0); }
      86% { opacity: 1; transform: translateY(0); }
      94% { opacity: 0; transform: translateY(-28px); }
      100% { opacity: 0; transform: translateY(-28px); }
    }
    @keyframes numFade {
      0% { opacity: 0; }
      8% { opacity: 1; }
      86% { opacity: 1; }
      94% { opacity: 0; }
      100% { opacity: 0; }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: 'GitHub Stats',
    css,
    body,
    textContent: `stats log scale Sample data ${items.map((x) => `${x.label} ${x.value}`).join(' ')}`,
    fontBufs,
  });
}

async function renderLanguages(data, themeName, fontBufs) {
  const t = THEMES[themeName];
  const width = 630;
  const height = 340;
  const langs = (data.languages || []).slice(0, 5);

  // Build 100 square assignments (1% each)
  const cells = [];
  for (let i = 0; i < langs.length; i++) {
    const count = Math.max(1, Math.round(langs[i].percent));
    const color = t.squares[Math.max(1, 4 - i)];
    for (let k = 0; k < count && cells.length < 100; k++) {
      cells.push(color);
    }
  }
  while (cells.length < 100) {
    cells.push(t.squares[0]);
  }

  const gridX = 36;
  const gridY = 74;
  const cellSize = 20;
  const gap = 4;
  const rects = [];
  for (let idx = 0; idx < 100; idx++) {
    const r = Math.floor(idx / 10);
    const c = idx % 10;
    const x = gridX + c * (cellSize + gap);
    const y = gridY + r * (cellSize + gap);
    const delay = (idx * 0.015).toFixed(3);
    rects.push(
      `<rect class="sq" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="3" fill="${cells[idx]}" style="animation-delay:${delay}s"/>`
    );
  }

  const legendX = 310;
  const legendStartY = 96;
  const legend = langs.map((l, i) => {
    const y = legendStartY + i * 42;
    const color = t.squares[Math.max(1, 4 - i)];
    return `
      <g class="leg" style="animation-delay:${(i * 0.12).toFixed(2)}s">
        <rect x="${legendX}" y="${y - 12}" width="14" height="14" rx="3" fill="${color}"/>
        <text x="${legendX + 24}" y="${y}" font-size="20" font-weight="700" fill="${t.text}">${escapeXml(l.name)}</text>
        <text x="${width - 32}" y="${y}" text-anchor="end" font-size="18" fill="${t.secondary}">${l.percent}%</text>
      </g>
    `;
  });

  const body = `
    ${cardChrome(width, height, t, 'languages', '100 squares · 1% each', data.isSample)}
    ${rects.join('\n    ')}
    ${legend.join('\n    ')}
  `;

  const css = `
    .sq { animation: sqIn 12s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .leg { animation: legIn 12s ease-in-out infinite; }
    @keyframes sqIn {
      0% { opacity: 0.12; transform: scale(0.4); }
      5% { opacity: 1; transform: scale(1); }
      86% { opacity: 1; transform: scale(1); }
      94% { opacity: 0.12; transform: scale(0.4); }
      100% { opacity: 0.12; transform: scale(0.4); }
    }
    @keyframes legIn {
      0% { opacity: 0; }
      8% { opacity: 1; }
      86% { opacity: 1; }
      94% { opacity: 0; }
      100% { opacity: 0; }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: 'Languages Breakdown',
    css,
    body,
    textContent: `languages 100 squares 1% each Sample data ${langs.map((l) => `${l.name} ${l.percent}%`).join(' ')}`,
    fontBufs,
  });
}

async function renderStreak(data, themeName, fontBufs) {
  const t = THEMES[themeName];
  const width = 1280;
  const height = 270;
  const streak = data.streak;
  const weeks = (streak.weeks || []).slice(-53);
  const longestStart = streak.longest?.start;
  const longestEnd = streak.longest?.end;

  const startX = 28;
  const startY = 82;
  const cell = 12;
  const gap = 3;
  const step = cell + gap;

  const squares = [];
  let streakDayIdx = 0;
  for (let w = 0; w < weeks.length; w++) {
    const days = weeks[w].contributionDays || [];
    for (let d = 0; d < days.length; d++) {
      const day = days[d];
      const x = startX + w * step;
      const y = startY + d * step;
      const count = day.contributionCount || 0;
      const inLongest = longestStart && longestEnd && day.date >= longestStart && day.date <= longestEnd;
      const shadeIdx = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4;
      const fill = t.squares[shadeIdx];

      if (inLongest) {
        const delay = (0.6 + streakDayIdx * 0.04).toFixed(2);
        streakDayIdx++;
        squares.push(
          `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}"/>` +
            `<rect class="streak-hi" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${t.accentBright}" style="animation-delay:${delay}s"/>`
        );
      } else {
        const delay = (w * 0.015).toFixed(3);
        squares.push(
          `<rect class="cal-sq" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}" style="animation-delay:${delay}s"/>`
        );
      }
    }
  }

  const panelX = 855;
  const statsBlocks = [
    { label: 'Total Contributions', val: `${streak.totalContributions}`, sub: 'past 12 months' },
    {
      label: 'Current Streak',
      val: `${streak.current?.length || 0} days`,
      sub: streak.current?.start ? `${streak.current.start} -> ${streak.current.end}` : 'no active streak',
    },
    {
      label: 'Longest Streak',
      val: `${streak.longest?.length || 0} days`,
      sub: streak.longest?.start ? `${streak.longest.start} -> ${streak.longest.end}` : '—',
    },
  ];

  const rightPanel = statsBlocks.map((b, i) => {
    const y = 84 + i * 58;
    return `
      <g transform="translate(${panelX}, ${y})">
        <text x="0" y="0" font-size="16" fill="${t.secondary}">${escapeXml(b.label)}</text>
        <text x="0" y="27" font-size="26" font-weight="700" fill="${i === 2 ? t.accentBright : t.text}">${escapeXml(b.val)}</text>
        <text x="175" y="25" font-size="15" fill="${t.secondary}">${escapeXml(b.sub)}</text>
      </g>
    `;
  });

  const body = `
    ${cardChrome(width, height, t, 'streak', '52 weeks contribution graph', data.isSample)}
    ${squares.join('\n    ')}
    <line x1="836" y1="64" x2="836" y2="${height - 20}" stroke="${t.border}" stroke-width="1"/>
    ${rightPanel.join('\n    ')}
  `;

  const css = `
    .cal-sq { animation: calIn 12s ease-in-out infinite; }
    .streak-hi { animation: hiIn 12s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes calIn {
      0% { opacity: 0.15; }
      6% { opacity: 1; }
      86% { opacity: 1; }
      94% { opacity: 0.15; }
      100% { opacity: 0.15; }
    }
    @keyframes hiIn {
      0% { opacity: 0; transform: scale(0.5); }
      5% { opacity: 1; transform: scale(1.15); }
      10% { opacity: 1; transform: scale(1); }
      86% { opacity: 1; transform: scale(1); }
      94% { opacity: 0; transform: scale(0.5); }
      100% { opacity: 0; transform: scale(0.5); }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: 'Contribution Streak',
    css,
    body,
    textContent: `streak 52 weeks contribution graph Sample data ${statsBlocks.map((b) => `${b.label} ${b.val} ${b.sub}`).join(' ')}`,
    fontBufs,
  });
}

async function renderProjectsHeading(themeName, fontBufs) {
  const t = THEMES[themeName];
  const width = 1280;
  const height = 54;
  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="20" y="21" width="12" height="12" rx="3" fill="${t.accentBright}"/>
    <text x="42" y="33" font-size="18" font-weight="700" fill="${t.text}">projects</text>
    <text x="${width - 24}" y="33" text-anchor="end" font-size="15" fill="${t.secondary}">click any card to open repo</text>
  `;
  return wrapSvg({
    width,
    height,
    title: 'Projects Heading',
    css: '',
    body,
    textContent: 'projects click any card to open repo',
    fontBufs,
  });
}

async function renderProjectCard(project, idx, themeName, fontBufs) {
  const t = THEMES[themeName];
  const width = 630;
  const height = 196;
  const descLines = wrapText(project.description || '', 52, 2);
  const tags = (project.tags || []).slice(0, 3);
  const delay = (idx * 0.12).toFixed(2);

  let tagX = 24;
  const tagNodes = tags.map((tag) => {
    const w = Math.round(tag.length * 9.5 + 26);
    const node = `
      <g transform="translate(${tagX}, 146)">
        <rect width="${w}" height="30" rx="7" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <text x="${w / 2}" y="20" text-anchor="middle" font-size="14" fill="${t.secondary}">#${escapeXml(tag)}</text>
      </g>
    `;
    tagX += w + 8;
    return node;
  });

  const body = `
    <g class="proj" style="animation-delay:${delay}s">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
      <rect x="24" y="23" width="13" height="13" rx="3" fill="${t.accentBright}"/>
      <text x="46" y="37" font-size="23" font-weight="700" fill="${t.text}">${escapeXml(project.name)}</text>
      <circle cx="${width - 116}" cy="30" r="5" fill="${t.accentBright}"/>
      <text x="${width - 102}" y="36" font-size="17" fill="${t.secondary}">${escapeXml(project.language || 'Code')}</text>
      <text x="24" y="78" font-size="18" fill="${t.secondary}">${escapeXml(descLines[0] || '')}</text>
      ${descLines[1] ? `<text x="24" y="104" font-size="18" fill="${t.secondary}">${escapeXml(descLines[1])}</text>` : ''}
      ${tagNodes.join('\n      ')}
      <text x="${width - 24}" y="167" text-anchor="end" font-size="17" font-weight="700" fill="${t.accentBright}">repo -&gt;</text>
    </g>
  `;

  const css = `
    .proj { animation: projIn 12s ease-in-out infinite; }
    @keyframes projIn {
      0% { opacity: 0.2; transform: translateY(8px); }
      7% { opacity: 1; transform: translateY(0); }
      86% { opacity: 1; transform: translateY(0); }
      94% { opacity: 0.2; transform: translateY(8px); }
      100% { opacity: 0.2; transform: translateY(8px); }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: `Project: ${project.name}`,
    css,
    body,
    textContent: `${project.name} ${project.language} ${project.description} ${tags.join(' ')} repo ->`,
    fontBufs,
  });
}

async function renderLinkCard(link, idx, themeName, fontBufs) {
  const t = THEMES[themeName];
  const width = 296;
  const height = 74;
  const iconPath = getSimpleIconPath(link.icon || link.label);
  const delay = (idx * 0.1).toFixed(2);

  const body = `
    <g class="lnk" style="animation-delay:${delay}s">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
      <rect x="14" y="15" width="44" height="44" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
      <g transform="translate(24, 25)">
        <path d="${iconPath}" fill="${t.accentBright}"/>
      </g>
      <text x="72" y="34" font-size="20" font-weight="700" fill="${t.text}">${escapeXml(link.label)}</text>
      <text x="72" y="56" font-size="16" fill="${t.secondary}">open -&gt;</text>
    </g>
  `;

  const css = `
    .lnk { animation: lnkIn 12s ease-in-out infinite; }
    @keyframes lnkIn {
      0% { opacity: 0.25; transform: translateY(4px); }
      6% { opacity: 1; transform: translateY(0); }
      86% { opacity: 1; transform: translateY(0); }
      94% { opacity: 0.25; transform: translateY(4px); }
      100% { opacity: 0.25; transform: translateY(4px); }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: `Link: ${link.label}`,
    css,
    body,
    textContent: `${link.label} open ->`,
    fontBufs,
  });
}

async function renderFooter(themeName, fontBufs) {
  const t = THEMES[themeName];
  const width = 1280;
  const height = 84;
  const barCount = 35;
  const startX = 290;
  const barSquares = [];
  for (let i = 0; i < barCount; i++) {
    const x = startX + i * 20;
    const delay = (i * 0.04).toFixed(2);
    barSquares.push(
      `<rect x="${x}" y="34" width="15" height="15" rx="3" fill="${t.squares[0]}"/>` +
        `<rect class="bar-sq" x="${x}" y="34" width="15" height="15" rx="3" fill="${t.accentBright}" style="animation-delay:${delay}s"/>`
    );
  }

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <text x="24" y="47" font-size="19" font-weight="700" fill="${t.text}">$ git push origin main</text>
    ${barSquares.join('\n    ')}
    <text class="done-txt" x="${width - 24}" y="47" text-anchor="end" font-size="18" font-weight="700" fill="${t.accentBright}">Everything up-to-date</text>
  `;

  const css = `
    .bar-sq { animation: barFill 12s ease-in-out infinite; }
    .done-txt { animation: doneFade 12s ease-in-out infinite; }
    @keyframes barFill {
      0% { opacity: 0; }
      5% { opacity: 1; }
      86% { opacity: 1; }
      94% { opacity: 0; }
      100% { opacity: 0; }
    }
    @keyframes doneFade {
      0% { opacity: 0; }
      14% { opacity: 1; }
      86% { opacity: 1; }
      94% { opacity: 0; }
      100% { opacity: 0; }
    }
  `;

  return wrapSvg({
    width,
    height,
    title: 'Footer — git push origin main',
    css,
    body,
    textContent: '$ git push origin main Everything up-to-date',
    fontBufs,
  });
}

function pictureTag(name, alt, widthAttr) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg" />
  <img alt="${escapeXml(alt)}" src="profile/cards/${name}-dark.svg" width="${widthAttr}" />
</picture>`;
}

function buildReadme(config) {
  const projects = (config.projects || []).slice(0, MAX_PROJECTS);
  const links = (config.links || []).slice(0, 4);

  const projectLinks = projects.map(
    (p, i) => `<a href="${p.url}">${pictureTag(`project-${i + 1}`, `${p.name} — ${p.description}`, '49%')}</a>`
  );
  const projectRows = [];
  for (let i = 0; i < projectLinks.length; i += 2) {
    projectRows.push(`<p>\n${projectLinks.slice(i, i + 2).join('\n')}\n</p>`);
  }

  const linkButtons = links.map(
    (l, i) => `<a href="${l.url}">${pictureTag(`link-${i + 1}`, `${l.label} profile link`, '23%')}</a>`
  );

  return `<div align="center">

${pictureTag('header', `${config.headerName} — GitHub profile header`, '100%')}

${pictureTag('about', 'About — git log timeline', '100%')}

${pictureTag('stack', 'Tech stack', '100%')}

<p>
${pictureTag('stats', 'GitHub stats', '49%')}
${pictureTag('languages', 'Languages breakdown', '49%')}
</p>

${pictureTag('streak', 'Contribution streak calendar', '100%')}

${pictureTag('projects-heading', 'Featured projects', '100%')}

${projectRows.join('\n')}

<p>
${linkButtons.join('\n')}
</p>

${pictureTag('footer', 'git push origin main — Everything up-to-date', '100%')}

</div>
`;
}

function buildPreviewHtml(config) {
  const projects = (config.projects || []).slice(0, MAX_PROJECTS);
  const links = (config.links || []).slice(0, 4);
  const renderSection = (mode) => {
    const projectRows = [];
    for (let i = 0; i < projects.length; i += 2) {
      projectRows.push(`<div class="row-2">
          ${projects.slice(i, i + 2).map((p, j) => `<a href="${p.url}" target="_blank" style="width:49%"><img src="cards/project-${i + j + 1}-${mode}.svg" style="width:100%" /></a>`).join('')}
        </div>`);
    }
    return `
    <section class="pane ${mode}">
      <h2>${mode.toUpperCase()} MODE</h2>
      <div class="readme">
        <img src="cards/header-${mode}.svg" style="width:100%" />
        <img src="cards/about-${mode}.svg" style="width:100%" />
        <img src="cards/stack-${mode}.svg" style="width:100%" />
        <div class="row-2">
          <img src="cards/stats-${mode}.svg" style="width:49%" />
          <img src="cards/languages-${mode}.svg" style="width:49%" />
        </div>
        <img src="cards/streak-${mode}.svg" style="width:100%" />
        <img src="cards/projects-heading-${mode}.svg" style="width:100%" />
        ${projectRows.join('\n        ')}
        <div class="row-4">
          ${links.map((l, i) => `<a href="${l.url}" target="_blank" style="width:23.5%"><img src="cards/link-${i + 1}-${mode}.svg" style="width:100%" /></a>`).join('')}
        </div>
        <img src="cards/footer-${mode}.svg" style="width:100%" />
      </div>
    </section>
  `;
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(config.username)} — Profile Cards Preview</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #111; color: #eee; }
    .pane { padding: 32px 16px; }
    .pane.dark { background: #0d1117; color: #f0f6fc; }
    .pane.light { background: #ffffff; color: #1f2328; }
    h2 { max-width: 896px; margin: 0 auto 16px; font-size: 14px; letter-spacing: 0.08em; opacity: 0.7; }
    .readme { max-width: 896px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
    .row-2 { display: flex; justify-content: space-between; gap: 2%; }
    .row-4 { display: flex; justify-content: space-between; gap: 2%; }
    img { display: block; height: auto; }
  </style>
</head>
<body>
  ${renderSection('dark')}
  ${renderSection('light')}
</body>
</html>
`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  let data;
  try {
    data = JSON.parse(await fs.readFile(DATA_PATH, 'utf8'));
    data.isSample = false;
  } catch {
    data = getSampleData(config.username);
  }

  const [regular, bold, avatarGrid] = await Promise.all([
    fs.readFile(FONT_REGULAR_PATH),
    fs.readFile(FONT_BOLD_PATH),
    getAvatarGrid(),
  ]);
  const fontBufs = { regular, bold };

  await fs.mkdir(CARDS_DIR, { recursive: true });

  const outputs = [];
  for (const themeName of ['dark', 'light']) {
    outputs.push([`header-${themeName}.svg`, await renderHeader(config, themeName, avatarGrid, fontBufs)]);
    outputs.push([`about-${themeName}.svg`, await renderAbout(config, themeName, fontBufs)]);
    outputs.push([`stack-${themeName}.svg`, await renderStack(config, themeName, fontBufs)]);
    outputs.push([`stats-${themeName}.svg`, await renderStats(data, themeName, fontBufs)]);
    outputs.push([`languages-${themeName}.svg`, await renderLanguages(data, themeName, fontBufs)]);
    outputs.push([`streak-${themeName}.svg`, await renderStreak(data, themeName, fontBufs)]);
    outputs.push([`projects-heading-${themeName}.svg`, await renderProjectsHeading(themeName, fontBufs)]);

    const projects = (config.projects || []).slice(0, MAX_PROJECTS);
    for (let i = 0; i < projects.length; i++) {
      outputs.push([`project-${i + 1}-${themeName}.svg`, await renderProjectCard(projects[i], i, themeName, fontBufs)]);
    }

    const links = (config.links || []).slice(0, 4);
    for (let i = 0; i < links.length; i++) {
      outputs.push([`link-${i + 1}-${themeName}.svg`, await renderLinkCard(links[i], i, themeName, fontBufs)]);
    }

    outputs.push([`footer-${themeName}.svg`, await renderFooter(themeName, fontBufs)]);
  }

  await Promise.all(outputs.map(([name, svg]) => fs.writeFile(path.join(CARDS_DIR, name), svg, 'utf8')));
  await fs.writeFile(path.join(ROOT_DIR, 'README.md'), buildReadme(config), 'utf8');
  await fs.writeFile(path.join(__dirname, 'preview.html'), buildPreviewHtml(config), 'utf8');

  console.log(`Rendered ${outputs.length} SVG cards (${data.isSample ? 'sample data' : 'live GitHub data'}), README.md, and profile/preview.html.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
