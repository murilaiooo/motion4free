import { clipLayout } from '../engine/clips';
import type { Caption, ClipRef, Segment, Word } from '../core/types';
import type { StyleDNA } from '../core/style';
import { SENTENCE_END, visualLength, wordWeight } from '../core/languages';

export interface CaptionOptions {
  maxChars: number;
  maxDurationSec: number;
  maxWords: number;
}

// Evita encerrar o quadro em "da" quando "da ciência" cabe no próximo.
const PREFIX = /^(?:o|a|os|as|em|de|do|da|dos|das|no|na|nos|nas|para|pra|com|pelo|pela|esse|essa|este|esta|the|of|to|an|with|for|in|on)$/iu;

export const DEFAULT_CAPTIONS: CaptionOptions = { maxChars: 22, maxDurationSec: 1.6, maxWords: 8 };

/** Cada estilo tem seu tamanho de legenda (Pop: 3 palavras; Documental: frases maiores). */
export function captionOptionsFor(style: StyleDNA): CaptionOptions {
  return { maxChars: style.captions.maxChars, maxWords: style.captions.maxWords, maxDurationSec: Math.max(1.2, style.captions.maxWords * 0.45) };
}

/** Agrupa palavras em legendas curtas (estilo Reels) já no tempo do vídeo editado. */
export function buildCaptions(words: Word[], segments: Segment[], opts: CaptionOptions = DEFAULT_CAPTIONS,
  clips: ClipRef[] = [], previous: Caption[] = [],
): Caption[] {
  const boundaries = new Set(clipLayout(clips).slice(1).map(c => Math.round(c.start * 1000)));
  // Uma divisão sem corte preserva a fala. Um salto na fonte encerra a legenda,
  // mesmo quando a palavra reaparece mais tarde em uma cópia do trecho.
  const runs: Segment[] = [];
  for (const segment of segments) {
    const last = runs.at(-1);
    if (last && !boundaries.has(Math.round(segment.srcStart * 1000)) && Math.abs(last.srcEnd - segment.srcStart) < 1e-7) last.srcEnd = segment.srcEnd;
    else runs.push({ ...segment });
  }
  const ordered = [...words].sort((a, b) => a.start - b.start);
  let offset = 0;
  const placed = runs.flatMap(({ srcStart, srcEnd }, run) => {
    let lo = 0;
    let hi = ordered.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (ordered[mid]!.start < srcStart) lo = mid + 1;
      else hi = mid;
    }
    const result = [];
    for (let i = lo; i < ordered.length; i++) {
      const w = ordered[i]!;
      if (w.start >= srcEnd) break;
      if (w.end > srcEnd + 0.001 || w.end <= w.start) continue;
      result.push({ ...w, run, start: offset + (w.start - srcStart), end: offset + (Math.min(srcEnd, w.end) - srcStart) });
    }
    offset += srcEnd - srcStart;
    return result;
  });

  // Preserve uma correção inteira mesmo se o novo estilo dividiria a frase.
  // Duas cópias da mesma fala podem ter correções diferentes.
  const corrections = new Map<number, Caption>();
  if (previous.length) {
    const occurrences = new Map<string, number[]>();
    placed.forEach((word, i) => {
      const positions = occurrences.get(word.id) ?? [];
      positions.push(i);
      occurrences.set(word.id, positions);
    });
    const seen = new Map<string, number>();
    for (const caption of previous) {
      const first = caption.wordIds[0];
      if (!first) continue;
      const at = occurrences.get(first)?.[seen.get(first) ?? 0];
      for (const id of caption.wordIds) seen.set(id, (seen.get(id) ?? 0) + 1);
      if (at === undefined) continue;
      const span = placed.slice(at, at + caption.wordIds.length);
      if (!caption.wordIds.every((id, i) => span[i]?.id === id && span[i]!.run === span[0]!.run)) continue;
      if (span.map(w => w.text.trim()).join(' ') !== caption.text) corrections.set(at, caption);
    }
  }
  const captions: Caption[] = [];
  let group: Word[] = [];
  const flush = (corrected?: string) => {
    if (group.length === 0) return;
    captions.push({
      id: `c${captions.length + 1}`,
      text: corrected ?? group.map((g) => g.text.trim()).join(' '),
      start: group[0]!.start,
      end: group[group.length - 1]!.end,
      wordIds: group.map((g) => g.id),
      wordStarts: group.map((g) => g.start),
    });
    group = [];
  };

  // palavras e letras contadas como aparecem na tela (chinês: caractere vale meia palavra e duas letras)
  const weightOf = (g: Word[]) => g.reduce((n, x) => n + wordWeight(x.text), 0);
  for (let k = 0; k < placed.length; k++) {
    const w = placed[k]!;
    const correction = corrections.get(k);
    if (correction) {
      flush();
      group = placed.slice(k, k + correction.wordIds.length);
      flush(correction.text);
      k += correction.wordIds.length - 1;
      continue;
    }
    if (placed[k - 1]?.run !== w.run) flush();
    const text = [...group, w].map((g) => g.text.trim()).join(' ');
    const len = visualLength(text);
    const count = weightOf(group);
    // a última palavra da frase (ou da fala) não fica sozinha numa legenda: cabe uma a mais
    const closes = SENTENCE_END.test(w.text.trim()) || placed[k + 1]?.run !== w.run;
    // vale tanto para o limite de palavras quanto para o de letras ("Três dicas | rápidas." virava uma palavra sozinha)
    const slack = count === opts.maxWords ? 8 : Math.max(4, Math.ceil(opts.maxChars * 0.2));
    const orphanSaved = closes && group.length > 0 && count <= opts.maxWords && len <= opts.maxChars + slack;
    const tooLong = !orphanSaved && (len > opts.maxChars || count >= opts.maxWords);
    const tooSlow = group.length > 0 && w.end - group[0]!.start > opts.maxDurationSec;
    const gap = group.length > 0 && w.start - group[group.length - 1]!.end > 0.6;
    if (group.length > 0 && (tooLong || tooSlow || gap)) {
      const tail = group.at(-1)!;
      const pairFits = !gap && group.length >= 3 && opts.maxWords >= 2 &&
        w.end - tail.start <= opts.maxDurationSec &&
        visualLength(tail.text.trim() + ' ' + w.text.trim()) <= opts.maxChars;
      if (pairFits && PREFIX.test(tail.text.trim())) {
        group.pop();
        flush();
        group.push(tail);
      } else flush();
    }
    group.push(w);
    if (SENTENCE_END.test(w.text.trim())) flush();
  }
  flush();
  return captions;
}
