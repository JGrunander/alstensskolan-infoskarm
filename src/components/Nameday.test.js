import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./Nameday.tsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('./Nameday.four.css', import.meta.url), 'utf8');

describe('Nameday heart icon', () => {
  test('heart path draws the full heart (both halves)', () => {
    const match = source.match(/d="([^"]+)"/);
    expect(match).not.toBeNull();
    // The canonical Material heart path; a dropped "3 22" segment drops the right half.
    expect(match[1]).toBe('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
  });
});

describe('Four-card nameday header size', () => {
  const num = (re) => parseFloat(css.match(re)[1]);
  test('the heart and the "Namnsdag" heading are 15 % larger than before', () => {
    expect(num(/\.nameday-four__heart \{ width: clamp\(([0-9.]+)px/)).toBeCloseTo(34 * 1.15, 1);
    expect(num(/\.nameday-four__heart \{ width: clamp\([0-9.]+px, ([0-9.]+)cqw/)).toBeCloseTo(13 * 1.15, 1);
    expect(num(/\.nameday-four__label \{[\s\S]*?font-size: clamp\(([0-9.]+)px/)).toBeCloseTo(20.8 * 1.15, 1);
    expect(num(/\.nameday-four__label \{[\s\S]*?font-size: clamp\([0-9.]+px, ([0-9.]+)cqw/)).toBeCloseTo(10.53 * 1.15, 1);
  });
  test('the names keep their 40px target and the card box is untouched', () => {
    expect(num(/\.nameday-four__names \{[\s\S]*?font-size: clamp\([0-9.]+px, [0-9.]+cqw, ([0-9.]+)px/)).toBe(40);
    expect(css).toContain('padding: 12px 10px 14px;');
  });
});
