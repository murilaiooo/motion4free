import { describe, expect, it, vi } from 'vitest';
import type { Word } from '../src/core/types';
import { buildTranscriptIndex, escapedUtf8Bytes, partitionContextWindows } from '../src/editorial/clip-context';
import { findContextualMoments, nudgeContextMoment, groundedMoment, titleFor } from '../src/editorial/clip-candidates';
import { originalOutputSpans } from '../src/editorial/clip-source-map';
import { discoverContextualMoments } from '../src/editorial/clip-discovery';

const transcript = (count: number, secondsPerWord = 0.5): Word[] =>
  Array.from({ length: count }, (_, i) => ({
    id: 'w' + i,
    text: i % 6 === 5 ? 'conclusão.' : i % 6 === 0 ? 'Questão' : 'resposta',
    start: i * secondsPerWord,
    end: i * secondsPerWord + secondsPerWord * 0.8,
  }));
const options = { length: 'curto' as const, count: 5 };

describe('issue #102 QA: long source context, bounded calls, manual edits and source mapping', () => {
  it('respects escaped UTF-8 bytes, advances, and includes the final minute and word', () => {
    const words = transcript(2400);
    words[650]!.text = '<não>';
    words[651]!.text = 'ação';
    const index = buildTranscriptIndex(words, 1201);
    const windows = partitionContextWindows(index, 2500, undefined, 30);
    expect(windows.length).toBeGreaterThan(3);
    expect(windows.at(-1)!.lastWord).toBe(words.length - 1);
    const covered = new Set<number>();
    for (const window of windows) {
      expect(escapedUtf8Bytes(window.body)).toBeLessThanOrEqual(2500);
      for (let i = window.firstWord; i <= window.lastWord; i++) covered.add(i);
    }
    expect(covered.size).toBe(words.length);
  });

  it('never performs an unbounded number of paid AI calls on a long recording', async () => {
    const words = transcript(10000);
    const ai = { source: 'provedor', complete: vi.fn(async () => '{"spans":[]}') };
    const progress = vi.fn();
    const result = await discoverContextualMoments(words, 5001, options, ai as any, new AbortController().signal, progress);
    expect(ai.complete.mock.calls.length).toBeLessThanOrEqual(32);
    expect(result.total).toBeGreaterThanOrEqual(result.covered);
    expect(result.moments.length).toBeGreaterThan(0);
    expect(progress).toHaveBeenCalled();
    if (result.total > 32) expect(result.warning).not.toBeNull();
  });

  it('rejects invented word IDs, stops provider requests and keeps local suggestions', async () => {
    const words = transcript(110);
    const ai = { source: 'provedor', complete: vi.fn(async () => JSON.stringify({
      spans: [{ firstWordId: 'invented', lastWordId: 'w90',
        titleFirstWordId: 'w30', titleLastWordId: 'w32', setupWordIds: ['w30'], payoffWordIds: ['w90'] }],
    })) };
    const result = await discoverContextualMoments(words, 56, options, ai as any, new AbortController().signal, () => {});
    expect(ai.complete).toHaveBeenCalledTimes(1);
    expect(result.warning?.key).toBe('CLIPES_IA_SEM_ANCORA');
    expect(result.moments.length).toBeGreaterThan(0);
  });

  it('a no-op boundary nudge keeps existing object identity', () => {
    const words = transcript(70);
    const items = findContextualMoments(words, 36, options);
    const first = items.find(item => item.start < 1);
    if (!first) return;
    expect(nudgeContextMoment(first, words, 36, 'start', -1)).toBe(first);
  });

  it('does not discard the final third when equally sound suggestions span the full recording', () => {
    const words = transcript(2400);
    const moments = findContextualMoments(words, 1201, { length: 'curto', count: 8 });
    expect(moments.length).toBe(8);
    expect(moments.some(moment => moment.start > 800)).toBe(true);
    expect(moments.some(moment => moment.start < 400)).toBe(true);
    for (const a of moments) for (const b of moments) if (a !== b) {
      const overlap = Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));
      expect(overlap / Math.min(a.end - a.start, b.end - b.start)).toBeLessThanOrEqual(0.5);
    }
  });

  it('clips provenance to actual requested end, omitting encoder padding', () => {
    const plan = { clips: [{ id: 'c1', duration: 12 }], segments: [{ srcStart: 0, srcEnd: 12 }] };
    const spans = originalOutputSpans(plan as any, { c1: { version: 1, sourceId: 'a'.repeat(64),
      sourceOffset: 40, sourceEnd: 49.5, sourceDuration: 100, derivedDuration: 12 } });
    expect(spans).toEqual([{ sourceId: 'a'.repeat(64), sourceStart: 40,
      sourceEnd: 49.5, outputStart: 0, outputEnd: 9.5 }]);
  });
});

it('flags unrelated sentences for review and selects a different grounded title when available', () => {
  const speech = 'Montanhas nevadas atraem turistas durante todo inverno. Cientistas publicaram resultados sobre bactérias resistentes ontem. Ônibus urbanos circulam perto daquele estádio municipal.';
  const words = speech.split(' ').map((text, i) => ({ id: 'w' + i, text, start: i, end: i + 0.9 }));
  const index = buildTranscriptIndex(words, words.length);
  const last = words.length - 1;
  const clip = groundedMoment(index, 0, last, options)!;
  expect(clip.sourceEvidence?.review.join(' ')).toContain('assunto mudou');
  expect(clip.reasons[0]).toBe('possível mudança de assunto');
  const used = new Set([clip.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')]);
  const second = titleFor(index, 0, last, undefined, used);
  expect(second).toBeTruthy();
  expect(second).not.toBe(clip.title);
  expect(speech).toContain(second);
});

it('requests review even when the last sentence repeats the first topic after unrelated passages', () => {
  const speech = 'Pesquisadores estudam planetas distantes. Ônibus urbanos circulam diariamente. Montanhas nevadas atraem turistas. Pesquisadores estudam planetas distantes.';
  const words = speech.split(' ').map((text, i) => ({ id: 'w' + i, text, start: i, end: i + 0.9 }));
  const clip = groundedMoment(buildTranscriptIndex(words, words.length), 0, words.length - 1, options)!;
  expect(clip.sourceEvidence?.review.join(' ')).toContain('assunto mudou');
});
