export const TOMATO_GRID: readonly string[] = [
  '........LL......',
  '.......LL.......',
  '..OOOLLLLLLOOO..',
  '.OOLLLLLLLLLLOO.',
  'OOOOLLOLLOLLOOOO',
  'OOOOLOOLLOOLOOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  '.OOOOOOOOOOOOOO.',
  '.OOOOOOOOOOOOOO.',
  '..OOOOOOOOOOOO..',
  '...OOOOOOOOOO...',
  '....OOOOOOOO....',
];

export const GRID_WIDTH = 16;
export const GRID_HEIGHT = 15;

export type ColorRamp = readonly [string, string, string, string, string, string, string];

export const RAMPS: Readonly<{
  ripe: ColorRamp;
  unripe: ColorRamp;
  leaf: ColorRamp;
  grey: ColorRamp;
}> = {
  ripe: ['#6B0F0C', '#8F1712', '#B3221A', '#D43423', '#E9553F', '#F58468', '#FFC0A8'],
  unripe: ['#66854A', '#7F9E59', '#9AB66E', '#B4CB88', '#CADCA5', '#DEEAC2', '#F2F7E2'],
  leaf: ['#12301C', '#1A4327', '#245633', '#326B41', '#478453', '#66A06F', '#8DBE93'],
  grey: ['#A9927F', '#BBA592', '#CDB9A7', '#DCCBBB', '#E8DACD', '#F2E8DE', '#FBF5EF'],
};

const RIPENING_ORDER_RAW = `
9,14 5,14 11,14 6,14 8,13 10,14 7,13 8,14 4,14 9,13 10,13 8,12 11,12 7,14
12,13 5,13 11,13 7,12 6,13 10,12 3,13 4,12 5,12 9,12 10,11 2,11 12,12 7,11
4,13 6,12 6,10 14,11 3,12 8,10 5,11 4,10 8,11 13,11 10,10 9,10 2,12 6,11
11,11 4,11 13,10 5,10 6,9 3,9 13,12 1,10 9,9 3,11 4,9 12,10 9,11 7,9
7,10 12,11 1,11 2,10 3,10 10,9 1,9 6,8 8,8 2,9 12,8 11,10 1,8 3,8
5,8 14,9 0,9 14,10 8,9 11,8 15,9 0,8 5,9 13,9 14,8 10,8 12,9 9,7
0,7 11,9 13,7 7,8 13,8 4,8 5,6 6,6 2,7 9,8 4,7 1,6 6,7 2,8
15,8 12,7 5,7 4,6 15,7 7,7 2,6 1,7 10,7 7,6 9,5 15,6 8,7 13,6
3,6 3,7 13,5 11,7 5,5 9,6 2,5 14,7 1,5 10,6 9,4 11,6 1,4 8,6
12,6 0,6 6,5 10,5 12,5 0,5 14,5 3,5 3,4 14,6 12,4 15,5 6,4 0,4
13,4 15,4 2,4 1,3 14,4 13,2 13,3 2,2 4,2 2,3 14,3 12,2 3,2 11,2
`;

export const RIPENING_ORDER: readonly (readonly [number, number])[] = RIPENING_ORDER_RAW
  .trim()
  .split(/\s+/)
  .map((pair) => {
    const [x, y] = pair.split(',').map(Number);
    return [x, y] as const;
  });

const HIGHLIGHT_CELLS = new Set(['3,5', '3,6', '2,6', '2,7']);

const RIPEN_RANK = new Map<string, number>();
RIPENING_ORDER.forEach(([x, y], index) => {
  RIPEN_RANK.set(`${x},${y}`, index + 1);
});

function clampTone(value: number): number {
  return Math.max(0, Math.min(6, Math.round(value)));
}

function cellNormal(x: number, y: number): { nx: number; ny: number; nz: number } {
  const nx = (x + 0.5 - 8) / 8.6;
  const ny = (y + 0.5 - 8.6) / 7.4;
  const nz = Math.sqrt(1 - Math.min(nx * nx + ny * ny, 0.97));
  return { nx, ny, nz };
}

function cellType(x: number, y: number): 'O' | 'L' | '.' {
  if (y < 0 || y >= GRID_HEIGHT || x < 0 || x >= GRID_WIDTH) return '.';
  return TOMATO_GRID[y][x] as 'O' | 'L' | '.';
}

function cellTone(x: number, y: number, kind: 'O' | 'L', highlighted: boolean): number {
  if (highlighted) return 4;
  const { nx, ny, nz } = cellNormal(x, y);
  if (kind === 'L') {
    const stemBonus = y <= 1 ? 1 : 0;
    return clampTone(2.6 - 1.2 * nx + stemBonus);
  }
  if (HIGHLIGHT_CELLS.has(`${x},${y}`)) return 6;
  let tone = 1.5 + 4.4 * (-0.5 * nx - 0.58 * ny + 0.64 * nz);
  if (cellType(x, y - 1) === 'L' || cellType(x - 1, y - 1) === 'L') {
    tone -= 1.6;
  }
  return clampTone(tone);
}

function cellHeight(x: number, y: number, kind: 'O' | 'L', highlighted: boolean): number {
  const { nz } = cellNormal(x, y);
  let h: number;
  if (kind === 'L') {
    h = y <= 1 ? 3.6 : Math.round((nz * 3.6 + 1.5) * 2) / 2;
  } else {
    h = Math.round(Math.max(0.5, nz * 3.6) * 2) / 2;
  }
  return highlighted ? h + 1.6 : h;
}

function fmt(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  if (Object.is(rounded, -0)) return '0';
  const s = String(rounded);
  return s.startsWith('-0.') ? `-.${s.slice(3)}` : s;
}

function escapeAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function sanitizeIdPrefix(prefix: string): string {
  const cleaned = prefix.replaceAll(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.length > 0 ? cleaned : 'tomato';
}

function buildSilhouettePath(includeLeaf: boolean): string {
  let d = '';
  for (let y = 0; y < GRID_HEIGHT; y++) {
    let x = 0;
    while (x < GRID_WIDTH) {
      const ch = TOMATO_GRID[y][x];
      const match = includeLeaf ? ch !== '.' : ch === 'O';
      if (!match) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < GRID_WIDTH) {
        const next = TOMATO_GRID[y][x + run];
        if (includeLeaf ? next !== '.' : next === 'O') {
          run++;
        } else {
          break;
        }
      }
      d += `M${x} ${y}h${run}v1h-${run}z`;
      x += run;
    }
  }
  return d;
}

const FULL_SILHOUETTE = buildSilhouettePath(true);
const BODY_SILHOUETTE = buildSilhouettePath(false);

export interface VoxelTomatoOptions {
  mode: 'progress' | 'single';
  /** Number of ripened blocks (0..154) when mode === 'progress'. */
  ripenedBlocks?: number;
  /** 1-based block number to highlight (raised and bright red). */
  highlightBlock?: number;
  /** Unique prefix for SVG filter IDs on the page. */
  idPrefix: string;
  /** Width attribute in pixels (height scales from viewBox). */
  width?: number;
  /** Accessible Vietnamese label. Omit for decorative SVG (aria-hidden). */
  label?: string;
  /** Primary shadow opacity (0.42 on coral hero, 0.25 on white background). */
  shadowOpacity?: number;
  /** Optional CSS class on the <svg> element. */
  className?: string;
}

export function renderVoxelTomatoSvg(options: VoxelTomatoOptions): string {
  const {
    mode,
    ripenedBlocks = 0,
    highlightBlock,
    idPrefix,
    width,
    label,
    shadowOpacity = mode === 'single' ? 0.25 : 0.42,
    className,
  } = options;

  const safePrefix = sanitizeIdPrefix(idPrefix);
  const sh1Id = `${safePrefix}-sh1`;
  const sh2Id = `${safePrefix}-sh2`;

  // Precompute heights for occlusion culling
  const heights: number[][] = Array.from({ length: GRID_HEIGHT }, () =>
    Array.from({ length: GRID_WIDTH }, () => 0),
  );

  for (let y = 0; y < GRID_HEIGHT; y++) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      const ch = cellType(x, y);
      if (ch === '.') continue;
      const rank = ch === 'O' ? RIPEN_RANK.get(`${x},${y}`) : undefined;
      const isHighlighted = rank !== undefined && rank === highlightBlock;
      heights[y][x] = cellHeight(x, y, ch, isHighlighted);
    }
  }

  const runs: Array<{ fill: string; d: string }> = [];
  const pushSegment = (fill: string, seg: string) => {
    const last = runs[runs.length - 1];
    if (last && last.fill === fill) {
      last.d += seg;
    } else {
      runs.push({ fill, d: seg });
    }
  };

  // Draw rows bottom to top, columns left to right
  for (let y = GRID_HEIGHT - 1; y >= 0; y--) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      const ch = cellType(x, y);
      if (ch === '.') continue;

      const rank = ch === 'O' ? RIPEN_RANK.get(`${x},${y}`) : undefined;
      const isHighlighted = rank !== undefined && rank === highlightBlock;

      let ramp: ColorRamp;
      if (isHighlighted) {
        ramp = RAMPS.ripe;
      } else if (mode === 'single') {
        ramp = RAMPS.grey;
      } else if (ch === 'L') {
        ramp = RAMPS.leaf;
      } else if (rank !== undefined && rank <= ripenedBlocks) {
        ramp = RAMPS.ripe;
      } else {
        ramp = RAMPS.unripe;
      }

      const tone = cellTone(x, y, ch, isHighlighted);
      const h = heights[y][x];
      const hAbove = y > 0 ? heights[y - 1][x] : 0;
      const hRight = x + 1 < GRID_WIDTH ? heights[y][x + 1] : 0;

      const dx = -0.36 * h;
      const dy = 0.36 * h;
      const fx = x + dx;
      const fy = y + dy;

      // Top face (visible if taller than neighbor above)
      if (h > hAbove) {
        const bx = x - 0.36 * hAbove;
        const by = y + 0.36 * hAbove;
        const topColor = ramp[Math.min(6, tone + 1)];
        pushSegment(
          topColor,
          `M${fmt(bx)} ${fmt(by)}L${fmt(bx + 1)} ${fmt(by)}L${fmt(fx + 1)} ${fmt(fy)}L${fmt(fx)} ${fmt(fy)}z`,
        );
      }

      // Right face (visible if taller than neighbor to the right)
      if (h > hRight) {
        const rx = x + 1 - 0.36 * hRight;
        const ry = y + 0.36 * hRight;
        const rightColor = ramp[Math.max(0, tone - 2)];
        pushSegment(
          rightColor,
          `M${fmt(rx)} ${fmt(ry)}L${fmt(rx)} ${fmt(ry + 1)}L${fmt(fx + 1)} ${fmt(fy + 1)}L${fmt(fx + 1)} ${fmt(fy)}z`,
        );
      }

      // Front face with 0.05 border one tone darker
      const borderColor = ramp[Math.max(0, tone - 1)];
      const frontColor = ramp[tone];
      pushSegment(borderColor, `M${fmt(fx)} ${fmt(fy)}h1v1h-1z`);
      pushSegment(frontColor, `M${fmt(fx + 0.05)} ${fmt(fy + 0.05)}h.9v.9h-.9z`);
    }
  }

  const paths = runs.map((r) => `<path fill="${r.fill}" d="${r.d}"/>`).join('');
  const a11y = label
    ? `role="img" aria-label="${escapeAttr(label)}"`
    : 'aria-hidden="true"';
  const widthAttr = width !== undefined ? ` width="${width}"` : '';
  const classAttr = className ? ` class="${escapeAttr(className)}"` : '';
  const sh2Opacity = fmt(shadowOpacity * 0.8);

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" ${a11y} viewBox="-1.4 -0.2 20.4 19.4"${widthAttr}${classAttr}>` +
    `<defs>` +
    `<filter id="${sh1Id}" x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="0.75"/></filter>` +
    `<filter id="${sh2Id}" x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="0.3"/></filter>` +
    `</defs>` +
    `<path transform="translate(1.5 2.2)" filter="url(#${sh1Id})" opacity="${fmt(shadowOpacity)}" fill="#7A1A10" d="${FULL_SILHOUETTE}"/>` +
    `<path transform="translate(0.5 0.9)" filter="url(#${sh2Id})" opacity="${sh2Opacity}" fill="#7A1A10" d="${BODY_SILHOUETTE}"/>` +
    paths +
    `</svg>`
  );
}

/**
 * Returns the compact `<path>` elements for the 16x15 flat shaded ripe tomato,
 * grouped by color with horizontal run-length merging.
 */
export function renderFlatTomatoPaths(): string {
  const colorMap = new Map<string, string>();

  for (let y = 0; y < GRID_HEIGHT; y++) {
    let x = 0;
    while (x < GRID_WIDTH) {
      const ch = cellType(x, y);
      if (ch === '.') {
        x++;
        continue;
      }
      const color = (ch === 'L' ? RAMPS.leaf : RAMPS.ripe)[cellTone(x, y, ch, false)];
      let run = 1;
      while (x + run < GRID_WIDTH) {
        const next = cellType(x + run, y);
        if (next === '.') break;
        const nextColor = (next === 'L' ? RAMPS.leaf : RAMPS.ripe)[
          cellTone(x + run, y, next, false)
        ];
        if (nextColor !== color) break;
        run++;
      }
      const prev = colorMap.get(color) ?? '';
      colorMap.set(color, `${prev}M${x} ${y}h${run}v1h-${run}z`);
      x += run;
    }
  }

  let out = '';
  for (const [fill, d] of colorMap) {
    out += `<path fill="${fill}" d="${d}"/>`;
  }
  return out;
}

const FLAT_TOMATO_PATHS = renderFlatTomatoPaths();

export interface FlatTomatoOptions {
  /** Width attribute in pixels (aspect ratio is 16:15). */
  size?: number;
  /** Accessible Vietnamese label. Omit for decorative SVG (aria-hidden). */
  label?: string;
  /** Optional CSS class on the <svg> element. */
  className?: string;
}

export function renderFlatTomatoSvg(options: FlatTomatoOptions = {}): string {
  const { size, label, className } = options;
  const a11y = label
    ? `role="img" aria-label="${escapeAttr(label)}"`
    : 'aria-hidden="true"';
  const sizeAttr = size !== undefined ? ` width="${size}"` : '';
  const classAttr = className ? ` class="${escapeAttr(className)}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" ${a11y} viewBox="0 0 ${GRID_WIDTH} ${GRID_HEIGHT}"${sizeAttr}${classAttr} shape-rendering="crispEdges">${FLAT_TOMATO_PATHS}</svg>`;
}
