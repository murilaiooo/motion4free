import { describe, expect, it } from 'vitest';
import { autoEdit } from '../src/editorial/auto-edit';
import { buildExportPreflight, fitSegmentsToSources } from '../src/editorial/export-preflight';

describe('export preflight', () => {
  const plan = autoEdit(6, [], []);
  it('reports the frame budget and source requirements before rendering', () => {
    const result = buildExportPreflight(plan, new Set(['c1']), true);
    expect(result.frames).toBe(180);
    expect(result.durationSec).toBe(6);
    expect(result.sourceIds).toEqual(['c1']);
  });
  it('refuses a missing source instead of exporting black frames', () => {
    expect(() => buildExportPreflight(plan, new Set(), true)).toThrow('M4F-405');
  });
  it('rejects an invalid persisted plan and reports absent audio explicitly', () => {
    expect(() => buildExportPreflight({ ...plan, segments: [] }, new Set(['c1']), true)).toThrow('M4F-406');
    expect(buildExportPreflight(plan, new Set(['c1']), false).warnings).toContain('O arquivo será exportado sem áudio.');
  });
  it('does not require an unused source retained in project history', () => {
    const multi = { ...plan, clips: [...plan.clips, { id: 'c2', name: 'unused', duration: 2, framing: null }] };
    expect(buildExportPreflight(multi, new Set(['c1']), true).sourceIds).toEqual(['c1']);
  });
});

describe('export preflight: segment ends rounded past the end of the file (M4F-405 in the v0.48 test)', () => {
  const base = autoEdit(6, [], []);
  const clip = { ...base.clips[0]!, duration: 23.966667 };
  const plan = { ...base, clips: [clip], segments: [{ srcStart: 0, srcEnd: 12 }, { srcStart: 23.77, srcEnd: 23.967 }] };
  it('accepts and trims a piece that ends a fraction of a millisecond after the video', () => {
    const result = buildExportPreflight(plan, new Set([clip.id]), true);
    expect(result.sourceIds).toEqual([clip.id]);
    const fitted = fitSegmentsToSources(plan);
    expect(fitted.segments.at(-1)!.srcEnd).toBeCloseTo(23.966667, 6);
  });
  it('still refuses a piece that is really outside the file', () => {
    const outside = { ...plan, segments: [{ srcStart: 0, srcEnd: 25 }] };
    expect(() => buildExportPreflight(outside, new Set([clip.id]), true)).toThrow(/M4F-40[56]/);
  });
  it('never rounds the last kept piece past the video duration', () => {
    const edited = autoEdit(23.966667, [], []);
    expect(edited.segments.at(-1)!.srcEnd).toBeLessThanOrEqual(23.966667);
    expect(() => buildExportPreflight(edited, new Set([edited.clips[0]!.id]), true)).not.toThrow();
  });
});
