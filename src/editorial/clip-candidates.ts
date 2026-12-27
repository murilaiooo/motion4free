import type { Word } from '../core/types';
import { findSoundMoments } from './sound-moments';
import { CLIP_LENGTHS, LEAD_SEC, TAIL_SEC, MAX_MOMENTS, clock, type Moment, type MomentOptions } from './highlights';
import { buildTranscriptIndex, sentenceBounds, type TranscriptIndex } from './clip-context';
import { CONTEXT_LABELS, contextFlags } from './context-policy';
import { cohesion, leadingFillers, plain, scoreSpan } from './clip-score';

// Frases curtas podem não ter vocabulário suficiente para comparar. Nesses casos
// cohesion devolve 0,5, e não tratamos falta de evidência como quebra de assunto.
const adjacentScores = new WeakMap<TranscriptIndex, number[]>();
function disconnectedSentences(index: TranscriptIndex, start: number, end: number): boolean {
  // Janelas sobrepostas compartilham os pares do mesmo índice de transcrição.
  let scores = adjacentScores.get(index);
  if (!scores) adjacentScores.set(index, scores = []);
  let consecutive = 0;
  for (let i = start + 1; i <= end; i++) {
    const overlap = scores[i] ??= cohesion(index.sentences[i - 1]!.text, index.sentences[i]!.text);
    consecutive = overlap === 0 ? consecutive + 1 : 0;
    if (consecutive >= 2) return true;
  }
  return false;
}

export function groundedMoment(index: TranscriptIndex, first: number, last: number, opts: MomentOptions, source: 'local-context' | 'ai-context' = 'local-context', titleBounds?: [number, number], manual = false, lazyTitle = false): Moment | null {
  const limit = manual ? { min: 5, max: 180, ideal: 45 } : CLIP_LENGTHS[opts.length];
  if (first < 0 || last < first || last >= index.words.length) return null;
  const bounds = sentenceBounds(index, first, last, limit.max);
  // Sem enrolação no começo ("é…", "hum", "então,"): o clipe já abre na frase de verdade (v0.37).
  const skip = manual ? 0 : leadingFillers(index.words.slice(bounds.first, index.sentences[index.sentenceAt[bounds.first]!]!.last + 1));
  const firstWord = bounds.first + skip;
  const words = index.words.slice(firstWord, bounds.last + 1);
  const a = words[0]!; const b = words.at(-1)!;
  const duration = b.end - a.start;
  if (duration < limit.min || duration > limit.max) return null;
  const text = words.map((word) => word.text.trim()).join(' ');
  const previous = index.words[firstWord - 1]; const next = index.words[bounds.last + 1];
  const requestedStart = Math.min(a.start, Math.max(0, a.start - LEAD_SEC, previous ? previous.end + 0.02 : 0));
  const requestedEnd = Math.max(b.end, Math.min(index.duration, b.end + TAIL_SEC, next ? next.start - 0.02 : Infinity));
  const lead = a.start - requestedStart, tail = requestedEnd - b.end;
  const paddingScale = lead + tail > 0 ? Math.min(1, Math.max(0, limit.max - duration) / (lead + tail)) : 0;
  const start = a.start - lead * paddingScale, end = Math.min(start + limit.max, b.end + tail * paddingScale);
  // Nota profissional (gancho, emoção, conclusão, energia, ritmo, fechamento, autonomia, assunto): clip-score.ts.
  const rated = scoreSpan(words, { limit, energy: opts.energy, energyStep: opts.energyStep });
  // A pontuação só delimita frases. Coesão lexical baixa é um sinal para revisão, não uma conclusão semântica.
  const firstSentence = index.sentenceAt[firstWord]!;
  const lastSentence = index.sentenceAt[bounds.last]!;
  const topicWarning = lastSentence - firstSentence >= 2 &&
    (rated.parts.assunto < 0.2 || disconnectedSentences(index, firstSentence, lastSentence))
    ? 'Há frases com pouco vocabulário em comum. Confira se o assunto mudou.' : null;
  const review = topicWarning ? [...bounds.flags, topicWarning] : bounds.flags;
  const score = Math.round(Math.max(0, Math.min(100, rated.score + (source === 'ai-context' ? 3 : 0) - bounds.flags.length * 10)) * 10) / 10;
  // Busca local: o título só é calculado para os escolhidos no fim (withTitle), não para os milhares de candidatos.
  const title = lazyTitle ? '' : titleFor(index, firstWord, bounds.last, titleBounds) ?? `Trecho em ${clock(start)}`;
  return {
    id: `ctx-${a.id}-${b.id}`, rank: 0, start, end,
    title, text, score, wordCount: words.length, breakdown: rated.parts,
    // Alerts are review prompts, not proof of a semantic defect: do NOT distort the
    // ranking by penalizing a correct negation, a condition or a comparison.
    reasons: [...(topicWarning ? ['possível mudança de assunto'] : []), ...rated.reasons, ...(review.length ? ['precisa de revisão de contexto antes de selecionar'] : []), source === 'ai-context' ? 'trecho proposto pela IA e conferido na transcrição' : 'escolhido pelas regras locais', 'nota estimada; não prevê visualizações', ...contextFlags(text).map(flag => CONTEXT_LABELS[flag])],
    sourceEvidence: { firstWordId: a.id, lastWordId: b.id, review, source },
  };
}

/** Frase inteira cabe até 80 caracteres (o cartão e a legenda do título aguentam; o nome do arquivo corta em 40). */
const TITLE_MAX = 80;
const terminal = (text: string) => /[.!?…]["”')]*$/.test(text);
/** Keep the spoken opening intact, including connectors and qualifications. */
export function titleFor(index: TranscriptIndex, first: number, last: number, _titleBounds?: [number, number], used?: ReadonlySet<string>): string | null {
  const sentence = index.sentences[index.sentenceAt[first]!];
  if (!sentence || sentence.last > last) return null;
  const text = index.words.slice(first, sentence.last + 1).map(w => w.text.trim()).join(' ');
  return terminal(text) && text.length <= TITLE_MAX && !used?.has(plain(text)) ? text : null;
}

/** Review-worthy quality stays first, but near-equal moments should not all come
 * from the beginning of a long recording. The first 20 picks use small temporal
 * novelty (max +14 points); everything else is filled by the original ranking.
 * This is NOT an estimate of views or semantic understanding.
 */
export function rankContextualMoments(input: readonly Moment[], count: number, dedupe = true): Moment[] {
  const sorted = [...input].sort((a, b) => (a.sourceEvidence?.review.length ?? 0) - (b.sourceEvidence?.review.length ?? 0) || b.score - a.score || a.start - b.start);
  const limit = Math.min(600, Math.max(1, count));
  const selected: Moment[] = [];
  const midpoint = (moment: Moment) => (moment.start + moment.end) / 2;
  const positions = sorted.map(midpoint);
  const temporalSpan = sorted.length ? Math.max(1, Math.max(...positions) - Math.min(...positions)) : 1;
  // Dois clipes que dizem a mesma coisa (palestra repetida, bordão, "como eu disse antes") contam como sobrepostos (v0.39).
  const contentOf = new Map<Moment, Set<string>>();
  const content = (m: Moment) => {
    let set = contentOf.get(m);
    if (!set) {
      set = new Set((plain(m.text).match(/[a-z0-9]+/g) ?? []).filter((t) => t.length >= 5));
      contentOf.set(m, set);
    }
    return set;
  };
  const sameContent = (a: Moment, b: Moment) => {
    const x = content(a), y = content(b);
    if (x.size < 8 || y.size < 8) return false;
    let shared = 0;
    for (const t of x) if (y.has(t)) shared++;
    return shared / Math.min(x.size, y.size) > 0.7;
  };
  // Mesma frase de abertura ("vale a pena voltar lá?") em dois clipes: para quem assiste é o mesmo clipe (v0.49).
  const openingOf = new Map<Moment, string>();
  const opening = (m: Moment) => {
    let key = openingOf.get(m);
    if (key === undefined) {
      const first = /^[^.!?…]*[.!?…]?/.exec(m.text.trim())?.[0] ?? '';
      const tokens = plain(first).match(/[a-z0-9]+/g) ?? [];
      key = tokens.length >= 3 ? tokens.slice(0, 8).join(' ') : '';
      openingOf.set(m, key);
    }
    return key;
  };
  const sameOpening = (a: Moment, b: Moment) => {
    const x = opening(a);
    if (!x || x !== opening(b)) return false;
    // mesma abertura e boa parte do resto em comum: o mesmo clipe para quem assiste
    const p = content(a), q = content(b);
    if (p.size < 4 || q.size < 4) return false;
    let shared = 0;
    for (const t of p) if (q.has(t)) shared++;
    return shared / Math.min(p.size, q.size) > 0.4;
  };
  const compatible = (candidate: Moment, other: Moment) => {
    const overlap = Math.max(0, Math.min(candidate.end, other.end) - Math.max(candidate.start, other.start));
    return overlap === 0 && !(dedupe && (sameContent(candidate, other) || sameOpening(candidate, other)));
  };
  // Depois de cada escolha, apenas o último clipe pode alterar a distância mínima
  // ou excluir um candidato que ainda estava disponível.
  const nearest = new Float64Array(sorted.length).fill(Infinity);
  for (let i = 0; i < Math.min(limit, 20); i++) {
    let choice: Moment | null = null;
    let value = -Infinity;
    const last = selected.at(-1);
    for (let j = 0; j < sorted.length; j++) {
      const candidate = sorted[j]!;
      if (nearest[j] === -1) continue;
      if (last && (last === candidate || !compatible(candidate, last))) {
        nearest[j] = -1;
        continue;
      }
      if (last) nearest[j] = Math.min(nearest[j]!, Math.abs(midpoint(last) - positions[j]!));
      const novelty = last ? 14 * nearest[j]! / temporalSpan : 0;
      const score = candidate.score - (candidate.sourceEvidence?.review.length ?? 0) * 120 + novelty;
      if (score > value) { choice = candidate; value = score; }
    }
    if (!choice) break;
    selected.push(choice);
  }
  for (const candidate of sorted) {
    if (selected.length >= limit) break;
    if (!selected.includes(candidate) && selected.every(other => compatible(candidate, other))) selected.push(candidate);
  }
  return selected.map((moment, i) => ({ ...moment, rank: i + 1 }));
}

/** Preenche o título de um momento local que foi criado sem título (busca em vídeo longo). */
function withTitle(index: TranscriptIndex, moment: Moment, used: ReadonlySet<string>): Moment {
  if (moment.title && !used.has(plain(moment.title))) return moment;
  const a = moment.sourceEvidence ? index.positions.get(moment.sourceEvidence.firstWordId) : undefined;
  const b = moment.sourceEvidence ? index.positions.get(moment.sourceEvidence.lastWordId) : undefined;
  return { ...moment, title: (a !== undefined && b !== undefined ? titleFor(index, a, b, undefined, used) : null) ?? `Trecho em ${clock(moment.start)}` };
}

/** All sentence starts are explored, not only a heuristic top-N. Candidate memory is bounded. */
export function findContextualMoments(words: readonly Word[], duration: number, opts: MomentOptions): Moment[] {
  const index = buildTranscriptIndex(words, duration);
  const limit = CLIP_LENGTHS[opts.length];
  let pool: Moment[] = [];
  // Monotone search keys tolerate overlapping ASR word ends without an all-pairs loop.
  let furthest = 0;
  const ends = index.sentences.map(sentence => (furthest = Math.max(furthest, index.words[sentence.last]!.end)));
  for (let a = 0; a < index.sentences.length; a++) {
    const first = index.sentences[a]!.first;
    const choices = new Set<number>();
    for (const target of [limit.min, limit.ideal, limit.max]) {
      let lo = a, hi = ends.length;
      const at = index.words[first]!.start + target;
      while (lo < hi) { const mid = (lo + hi) >>> 1; if (ends[mid]! < at) lo = mid + 1; else hi = mid; }
      for (const b of [lo - 1, lo, lo + 1]) if (b >= a && b < ends.length) choices.add(b);
    }
    for (const b of choices) {
      const last = index.sentences[b]!.last;
      const seconds = index.words[last]!.end - index.words[first]!.start;
      if (seconds < limit.min || seconds > limit.max) continue;
      const moment = groundedMoment(index, first, last, opts, 'local-context', undefined, false, true);
      if (moment) pool.push(moment);
    }
    // Retain temporal diversity across the whole recording rather than a prefix-only cap.
    if (pool.length > 600) pool = rankContextualMoments(pool, 200, false);
  }
  // Filmes, séries, shows: cenas fortes sem fala também concorrem (v0.39), com nota modesta.
  if (opts.energy && opts.energyStep) pool.push(...findSoundMoments(words, duration, opts.energy, opts.energyStep, limit));
  // The old finder remains an explicit UI baseline; do not allocate its all-pairs pool on this bounded path.
  const used = new Set<string>();
  return rankContextualMoments(pool, Math.min(MAX_MOMENTS, opts.count)).map(moment => {
    const result = withTitle(index, moment, used);
    used.add(plain(result.title));
    return result;
  });
}

/** Manual curation snaps to entire indexed sentences, then re-evaluates the new bounds. */
export function nudgeContextMoment(moment: Moment, words: readonly Word[], duration: number, edge: 'start' | 'end', direction: -1 | 1): Moment {
  const index = buildTranscriptIndex(words, duration);
  const first = words.findIndex((word) => word.start >= moment.start - 0.001);
  let last = first;
  while (last + 1 < words.length && words[last + 1]!.end <= moment.end + 0.001) last++;
  if (first < 0 || last < first) return moment;
  const a = index.sentenceAt[first]! + (edge === 'start' ? direction : 0);
  const b = index.sentenceAt[last]! + (edge === 'end' ? direction : 0);
  if (a < 0 || b >= index.sentences.length || a > b) return moment;
  const next = groundedMoment(index, index.sentences[a]!.first, index.sentences[b]!.last, { length: 'longo', count: 1 }, 'local-context', undefined, true);
  if (next && next.start === moment.start && next.end === moment.end) return moment;
  return next ? { ...next, rank: moment.rank, userBounds: true, title: moment.userTitle ? moment.title : next.title, userTitle: moment.userTitle, reasons: ['bordas ajustadas manualmente por frase; confira o contexto', ...next.reasons] } : moment;
}
