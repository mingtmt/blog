import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  RIPENING_ORDER,
  TOMATO_GRID,
  renderFlatTomatoSvg,
  renderVoxelTomatoSvg,
} from './tomato.ts';

describe('TOMATO_GRID and RIPENING_ORDER', () => {
  it('has 16x15 grid with exactly 154 body cells', () => {
    assert.equal(TOMATO_GRID.length, 15);
    let bodyCount = 0;
    for (const row of TOMATO_GRID) {
      assert.equal(row.length, 16);
      for (const ch of row) {
        if (ch === 'O') bodyCount++;
      }
    }
    assert.equal(bodyCount, 154);
  });

  it('lists every body cell exactly once in RIPENING_ORDER and no non-body cells', () => {
    assert.equal(RIPENING_ORDER.length, 154);
    const seen = new Set<string>();
    for (const [x, y] of RIPENING_ORDER) {
      assert.ok(y >= 0 && y < 15, `y out of bounds: ${y}`);
      assert.ok(x >= 0 && x < 16, `x out of bounds: ${x}`);
      assert.equal(TOMATO_GRID[y][x], 'O', `cell (${x},${y}) is not a body cell`);
      const key = `${x},${y}`;
      assert.equal(seen.has(key), false, `duplicate cell ${key}`);
      seen.add(key);
    }
    assert.equal(seen.size, 154);
  });
});

describe('SVG renderers', () => {
  it('renders voxel tomato with unique filter ids per idPrefix', () => {
    const svgA = renderVoxelTomatoSvg({
      mode: 'progress',
      ripenedBlocks: 1,
      idPrefix: 'a',
      label: '1 trên 154 khối đã chín',
    });
    const svgB = renderVoxelTomatoSvg({
      mode: 'progress',
      ripenedBlocks: 38,
      idPrefix: 'b',
      label: '38 trên 154 khối đã chín',
    });

    assert.match(svgA, /id="a-sh1"/);
    assert.match(svgA, /url\(#a-sh1\)/);
    assert.match(svgA, /id="a-sh2"/);
    assert.match(svgA, /url\(#a-sh2\)/);
    assert.match(svgB, /id="b-sh1"/);
    assert.doesNotMatch(svgB, /id="a-sh1"/);
    assert.match(svgA, /role="img"/);
    assert.match(svgA, /aria-label="1 trên 154 khối đã chín"/);
  });

  it('renders decorative flat tomato with aria-hidden when no label is given', () => {
    const svg = renderFlatTomatoSvg({ size: 28 });
    assert.match(svg, /aria-hidden="true"/);
    assert.doesNotMatch(svg, /<filter/);
    assert.ok(svg.length < 3000, `flat SVG should be compact, got ${svg.length} bytes`);
  });

  it('renders grey post-page tomato with a single highlighted red block', () => {
    const svg = renderVoxelTomatoSvg({
      mode: 'single',
      highlightBlock: 38,
      idPrefix: 'post',
      label: 'Vị trí khối số 38',
    });
    // Should contain grey ramp colors and highlighted red ramp colors, no unripe green
    assert.match(svg, /#DCCBBB/);
    assert.match(svg, /#E9553F/);
    assert.doesNotMatch(svg, /#B4CB88/);
    assert.doesNotMatch(svg, /#326B41/);
  });
});
