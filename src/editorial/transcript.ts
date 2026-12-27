import type { Caption, Segment, Word } from '../core/types';
import { isSourceOrdered, outputToSource, sourceToOutput, sourceToOutputClamped } from '../engine/timeline';

/**
 * Transcrição em parágrafo (editor de legendas da v0.10): as palavras na ordem da fala, agrupadas
 * por legenda, com as palavras que ficaram em trechos cortados entre elas (aparecem riscadas).
 * Camada pura: a tela só desenha o que esta função devolve.
 */

export interface TranscriptToken {
  text: string;
  /** início da palavra no vídeo editado */
  start: number;
}

export type TranscriptBlock =
  | { kind: 'caption'; id: string; start: number; end: number; text: string; tokens: TranscriptToken[]; edited: boolean }
  | { kind: 'cut'; key: string; srcStart: number; srcEnd: number; words: string[] };

function tokensOf(c: Caption): TranscriptToken[] {
  const parts = c.text.split(/\s+/).filter(Boolean);
  if (c.wordStarts.length === parts.length) return parts.map((text, i) => ({ text, start: c.wordStarts[i]! }));
  // texto corrigido: tempo distribuído pelo tamanho das palavras
  const total = parts.reduce((a, p) => a + p.length, 0) || 1;
  let acc = 0;
  return parts.map((text) => {
    const start = c.start + ((c.end - c.start) * acc) / total;
    acc += text.length;
    return { text, start };
  });
}

function originalText(c: Caption, byId: Map<string, Word>): string {
  return c.wordIds
    .map((id) => byId.get(id)?.text ?? '')
    .filter(Boolean)
    .join(' ');
}

export function buildTranscript(words: Word[], captions: Caption[], segments: Segment[]): TranscriptBlock[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  const inCaption = new Set(captions.flatMap((c) => c.wordIds));
  const items: { at: number; block: TranscriptBlock }[] = [];
  // pedaços em ordem própria ou repetidos (v0.17): o roteiro segue o vídeo final, não a gravação
  const byOutput = !isSourceOrdered(segments);

  for (const c of captions) {
    const first = c.wordIds.length ? byId.get(c.wordIds[0]!) : undefined;
    const at = byOutput ? c.start : (first?.start ?? outputToSource(segments, c.start) ?? 0);
    const orig = originalText(c, byId);
    items.push({ at, block: { kind: 'caption', id: c.id, start: c.start, end: c.end, text: c.text, tokens: tokensOf(c), edited: orig !== '' && orig !== c.text } });
  }

  // palavras que caíram num corte, agrupadas quando seguidas
  let run: Word[] = [];
  const flush = () => {
    if (!run.length) return;
    const a = run[0]!;
    const b = run.at(-1)!;
    items.push({ at: byOutput ? sourceToOutputClamped(segments, a.start) : a.start, block: { kind: 'cut', key: `x${a.id}`, srcStart: a.start, srcEnd: b.end, words: run.map((w) => w.text) } });
    run = [];
  };
  for (const w of [...words].sort((a, b) => a.start - b.start)) {
    const mid = (w.start + w.end) / 2;
    const cut = !inCaption.has(w.id) && sourceToOutput(segments, mid) === null;
    if (cut) run.push(w);
    else if (inCaption.has(w.id)) flush();
  }
  flush();

  return items.sort((x, y) => x.at - y.at || (x.block.kind === 'cut' ? -1 : 1)).map((i) => i.block);
}

/** Legenda e palavra faladas no instante `t` (tempo do vídeo editado). */
export function activeToken(blocks: TranscriptBlock[], t: number): { captionId: string; index: number } | null {
  for (const b of blocks) {
    if (b.kind !== 'caption' || t < b.start || t >= b.end) continue;
    let index = 0;
    b.tokens.forEach((tok, i) => {
      if (tok.start <= t) index = i;
    });
    return { captionId: b.id, index };
  }
  return null;
}

/** Páginas com até `perPage` legendas; a parte cortada fica com a legenda que vem depois dela. */
export function paginate(blocks: TranscriptBlock[], perPage: number): TranscriptBlock[][] {
  const pages: TranscriptBlock[][] = [[]];
  let count = 0;
  for (const b of blocks) {
    if (b.kind === 'caption') {
      if (count === perPage) {
        // move os cortes pendentes do fim da página para a próxima
        const cur = pages.at(-1)!;
        const tail: TranscriptBlock[] = [];
        while (cur.length && cur.at(-1)!.kind === 'cut') tail.unshift(cur.pop()!);
        pages.push(tail);
        count = 0;
      }
      count++;
    }
    pages.at(-1)!.push(b);
  }
  return pages;
}

export function pageOfCaption(pages: TranscriptBlock[][], captionId: string): number {
  return pages.findIndex((p) => p.some((b) => b.kind === 'caption' && b.id === captionId));
}

/** Busca literal por termos inteiros. Nomes com símbolos e substituições com $ são texto. */
/** "dica" → "Ideia" quando a ocorrência começa com maiúscula (início de frase). */
const keepCase = (found: string, to: string) => found.charAt(0) !== found.charAt(0).toLocaleLowerCase() && to.charAt(0) === to.charAt(0).toLocaleLowerCase()
  ? to.charAt(0).toLocaleUpperCase() + to.slice(1) : to;

export function findCaptions(captions: Caption[], query: string, replacement: string, matchCase = false) {
  const term = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!term) return [];
  const phrase = matchCase ? term.replace(/\s+/g, '[\\s,;:–—-]+') : term;
  const pattern = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])${phrase}(?![\\p{L}\\p{M}\\p{N}_])`, 'giu');
  return captions.flatMap(({ id, text, start }) => {
    if (text.search(pattern) < 0) return [];
    return [{ id, text, start, after: text.replace(pattern, (found) => matchCase ? keepCase(found, replacement.trim()) : replacement.trim()) }];
  });
}

export function flaggedWords(words: Word[], captions: Caption[]) {
  const flagged = new Map(words.filter(w => w.needsReview).map(w => [w.id, w.text.trim()]));
  if (!flagged.size) return [];
  return captions.flatMap(c => {
    const tokens = tokensOf(c);
    const remaining = new Set(c.wordIds.filter(id => flagged.has(id)));
    return tokens.flatMap(({ text, start }, index) => {
      const id = [...remaining].find(key => flagged.get(key) === text);
      if (!id) return [];
      remaining.delete(id);
      return [{ id: c.id, index, text, start }];
    });
  });
}

/**
 * Depois de corrigir uma legenda à mão, acha a troca feita (palavras que mudaram) e as outras
 * legendas com o mesmo erro, para oferecer "corrigir todas" (pedido do teste da v0.48: corrigir
 * "mochan" em 9,2 s deixava o mesmo erro em 11,0 s).
 */
export function correctionTerms(before: string, after: string) {
  const a = before.trim().split(/\s+/).filter(Boolean);
  const b = after.trim().split(/\s+/).filter(Boolean);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  let from = a.slice(head, a.length - tail).join(' ');
  let to = b.slice(head, b.length - tail).join(' ');
  const edge = /[\p{P}\s]+$/u;
  while (from && to) {
    const fp = from.match(edge)?.[0] ?? '';
    const tp = to.match(edge)?.[0] ?? '';
    if (!fp || fp !== tp) break;
    from = from.slice(0, -fp.length);
    to = to.slice(0, -tp.length);
  }
  if (!from.replace(/[\p{P}\s]/gu, '') || from === to) return null;
  return { from, to };
}

export function repeatedCorrection(captions: Caption[], editedId: string, before: string, after: string) {
  const terms = correctionTerms(before, after);
  if (!terms) return null;
  const { from, to } = terms;
  const hits = findCaptions(captions.filter((c) => c.id !== editedId), from, to, true).filter((r) => r.after !== r.text);
  if (!hits.length) return null;
  return { from, to, changes: new Map(hits.map((r) => [r.id, r.after])) };
}
